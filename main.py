"""Susambil API: receives trip requests, alerts the owner and serves the admin panel's data."""
import csv
import io
import os
import re
import secrets
from contextlib import asynccontextmanager
from datetime import date, timedelta
from typing import Annotated, Literal
from uuid import UUID

from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend import telegram
from backend.db import IS_SQLITE, Base, SessionLocal, Setting, TripRequest, engine
from backend.security import (admin_password, login_matches, make_token,
                              password_is_weak, rate_limit, require_admin)

SITE_URL = os.getenv("SITE_URL", "https://susambil-travel.onrender.com").rstrip("/")
ALLOWED_ORIGINS = [o.strip().rstrip("/") for o in os.getenv(
    "ALLOWED_ORIGINS",
    f"{SITE_URL},https://susambil-1.onrender.com,http://localhost:4321",
).split(",") if o.strip()]

Kind = Literal["trip", "hotel", "train", "transfer", "guide", "other", "partner"]
Status = Literal["new", "in_progress", "confirmed", "done", "cancelled"]
Channel = Literal["telegram", "whatsapp", "phone", "email"]
SETTING_KEYS = ("phone", "telegram", "whatsapp", "instagram", "email")
PER_PAGE = 30


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    if not admin_password():
        print("[susambil] ADMIN_PASSWORD is not set, so admin sign-in is disabled.")
    yield


app = FastAPI(title="Susambil API", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(
    CORSMiddleware, allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"], max_age=86400,
)


def get_db():
    with SessionLocal() as db:
        yield db


Db = Annotated[Session, Depends(get_db)]


# ------------------------------------------------------------------ public

class PlanStop(BaseModel):
    city: str = Field(pattern=r"^[a-z]{2,20}$")
    nights: int = Field(ge=1, le=7)


class PlanIn(BaseModel):
    stops: list[PlanStop] = Field(min_length=1, max_length=8)
    level: Literal["budget", "mid", "high"]
    guide: bool
    low: int = Field(ge=0, le=1_000_000)
    high: int = Field(ge=0, le=1_000_000)


class RequestIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    client_key: UUID
    kind: Kind
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(max_length=40)
    channel: Channel
    contact: str = Field("", max_length=120)
    lang: Literal["uz", "ru", "en"] = "uz"
    start_date: date | None = None
    people: int | None = Field(None, ge=1, le=200)
    message: str = Field("", max_length=2000)
    plan: PlanIn | None = None
    website: str = Field("", max_length=200)  # hidden field that only bots fill in

    @field_validator("phone")
    @classmethod
    def phone_has_digits(cls, value: str) -> str:
        if not re.fullmatch(r"\+?[\d\s\-()]+", value) or not 7 <= sum(c.isdigit() for c in value) <= 15:
            raise ValueError("invalid phone")
        return value

    @field_validator("start_date")
    @classmethod
    def not_in_the_past(cls, value: date | None) -> date | None:
        # One day of slack, because the visitor's clock may be behind the server's.
        if value and value < date.today() - timedelta(days=1):
            raise ValueError("date is in the past")
        return value


def new_code() -> str:
    # No 0/O or 1/I, because people read these codes aloud.
    return "".join(secrets.choice("23456789ABCDEFGHJKLMNPQRSTUVWXYZ") for _ in range(8))


KIND_UZ = {"trip": "Sayohat", "hotel": "Mehmonxona", "train": "Poyezd chiptasi", "transfer": "Transfer",
           "guide": "Gid", "other": "Boshqa", "partner": "Hamkorlik"}


def alert_text(row: TripRequest) -> str:
    lines = [f"Yangi so‘rov {row.code}: {KIND_UZ[row.kind]}", f"Ism: {row.name}", f"Telefon: {row.phone}",
             f"Aloqa: {row.channel} {row.contact}".rstrip(), f"Til: {row.lang}"]
    if row.start_date:
        lines.append(f"Sana: {row.start_date:%d.%m.%Y}")
    if row.people:
        lines.append(f"Odam soni: {row.people}")
    if row.plan:
        stops = ", ".join(f"{s['city']} ({s['nights']} kecha)" for s in row.plan["stops"])
        lines += [f"Reja: {stops}", f"Daraja: {row.plan['level']}, gid: {'ha' if row.plan['guide'] else 'yo‘q'}",
                  f"Taxminan: ${row.plan['low']}–{row.plan['high']}"]
    if row.message:
        lines += ["", row.message]
    return "\n".join(lines + ["", f"{SITE_URL}/admin/"])


@app.get("/api/health")
def health() -> dict:
    return {"ok": True}


@app.post("/api/requests", status_code=201, dependencies=[Depends(rate_limit("request", 6, 600))])
def create_request(data: RequestIn, background: BackgroundTasks, db: Db) -> dict:
    if data.website:
        raise HTTPException(400, "rejected")
    key = str(data.client_key)
    same_key = select(TripRequest).where(TripRequest.client_key == key)
    if existing := db.scalar(same_key):
        return {"code": existing.code}
    row = TripRequest(code=new_code(), client_key=key, status="new", note="",
                      **data.model_dump(exclude={"client_key", "website"}))
    db.add(row)
    try:
        db.commit()
    except IntegrityError:  # the same request arrived twice at once
        db.rollback()
        if existing := db.scalar(same_key):
            return {"code": existing.code}
        raise
    background.add_task(telegram.send, alert_text(row))
    return {"code": row.code}


@app.get("/api/requests/{code}", dependencies=[Depends(rate_limit("status", 20, 300))])
def request_status(code: str, db: Db) -> dict:
    row = db.scalar(select(TripRequest).where(TripRequest.code == code.strip().upper()))
    if not row:
        raise HTTPException(404, "not_found")
    # Nothing personal here: anyone holding the code can see this.
    return {"code": row.code, "kind": row.kind, "status": row.status, "created_at": row.created_at}


def read_settings(db: Session) -> dict[str, str]:
    saved = {s.key: s.value for s in db.scalars(select(Setting))}
    return {key: saved.get(key, "") for key in SETTING_KEYS}


@app.get("/api/settings")
def public_settings(db: Db) -> dict[str, str]:
    return read_settings(db)


# ------------------------------------------------------------------- admin

class LoginIn(BaseModel):
    username: str = Field(max_length=100)
    password: str = Field(max_length=200)


@app.post("/api/admin/login", dependencies=[Depends(rate_limit("login", 5, 300))])
def login(data: LoginIn) -> dict:
    if not admin_password():
        raise HTTPException(503, "admin_password_not_set")
    if not login_matches(data.username, data.password):
        raise HTTPException(401, "wrong_login")
    return {"token": make_token()}


def full_row(row: TripRequest) -> dict:
    fields = ("id", "code", "kind", "status", "name", "phone", "channel", "contact", "lang",
              "start_date", "people", "message", "plan", "note", "created_at")
    return {name: getattr(row, name) for name in fields}


def filtered(status: str, kind: str, q: str):
    query = select(TripRequest)
    if status:
        query = query.where(TripRequest.status == status)
    if kind:
        query = query.where(TripRequest.kind == kind)
    if q := q.strip():
        query = query.where(or_(*(col.icontains(q, autoescape=True) for col in
                                  (TripRequest.name, TripRequest.phone, TripRequest.code, TripRequest.contact))))
    return query


admin = Depends(require_admin)


@app.get("/api/admin/requests", dependencies=[admin])
def list_requests(db: Db, status: str = "", kind: str = "", q: str = Query("", max_length=100),
                  page: int = Query(1, ge=1, le=100000)) -> dict:
    query = filtered(status, kind, q)
    total = db.scalar(select(func.count()).select_from(query.subquery()))
    rows = db.scalars(query.order_by(TripRequest.id.desc()).offset((page - 1) * PER_PAGE).limit(PER_PAGE))
    counts = dict(db.execute(select(TripRequest.status, func.count()).group_by(TripRequest.status)).all())
    return {"items": [full_row(r) for r in rows], "total": total, "per_page": PER_PAGE, "counts": counts}


class RequestPatch(BaseModel):
    status: Status | None = None
    note: str | None = Field(None, max_length=2000)


def find(db: Session, request_id: int) -> TripRequest:
    row = db.get(TripRequest, request_id)
    if not row:
        raise HTTPException(404, "not_found")
    return row


@app.patch("/api/admin/requests/{request_id}", dependencies=[admin])
def update_request(request_id: int, data: RequestPatch, db: Db) -> dict:
    row = find(db, request_id)
    for name, value in data.model_dump(exclude_none=True).items():
        setattr(row, name, value)
    db.commit()
    return full_row(row)


@app.delete("/api/admin/requests/{request_id}", status_code=204, dependencies=[admin])
def delete_request(request_id: int, db: Db) -> None:
    db.delete(find(db, request_id))
    db.commit()


def csv_cell(value) -> str:
    text = "" if value is None else str(value)
    # Spreadsheets run cells that start with these characters as formulas.
    return "'" + text if text.startswith(("=", "+", "-", "@", "\t", "\r")) else text


@app.get("/api/admin/export.csv", dependencies=[admin])
def export_csv(db: Db) -> Response:
    out = io.StringIO()
    writer = csv.writer(out)
    columns = ("code", "created_at", "status", "kind", "name", "phone", "channel", "contact", "lang",
               "start_date", "people", "message", "plan", "note")
    writer.writerow(columns)
    for row in db.scalars(select(TripRequest).order_by(TripRequest.id.desc())):
        writer.writerow([csv_cell(getattr(row, c)) for c in columns])
    return Response("\ufeff" + out.getvalue(), media_type="text/csv; charset=utf-8")


class SettingsIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    phone: str = Field("", max_length=40, pattern=r"^(\+?[\d\s\-()]{7,})?$")
    telegram: str = Field("", max_length=64, pattern=r"^(@?[A-Za-z0-9_]{4,})?$")
    whatsapp: str = Field("", max_length=40, pattern=r"^(\+?[\d\s\-()]{7,})?$")
    instagram: str = Field("", max_length=64, pattern=r"^(@?[A-Za-z0-9_.]+)?$")
    email: str = Field("", max_length=120, pattern=r"^([^@\s]+@[^@\s]+\.[^@\s]+)?$")


@app.put("/api/admin/settings", dependencies=[admin])
def save_settings(data: SettingsIn, db: Db) -> dict[str, str]:
    for key, value in data.model_dump().items():
        db.merge(Setting(key=key, value=value.removeprefix("@")))
    db.commit()
    return read_settings(db)


@app.get("/api/admin/system", dependencies=[admin])
def system() -> dict:
    return {"permanent_database": not IS_SQLITE, "telegram": telegram.configured(),
            "weak_password": password_is_weak()}


@app.post("/api/admin/telegram-test", dependencies=[admin])
def telegram_test() -> dict:
    return {"sent": telegram.send("Susambil: Telegram xabarlari ishlayapti.")}


# Links to the old server-rendered pages lead to the new site.
@app.get("/{path:path}", include_in_schema=False)
def to_site(path: str):
    if path.startswith("api/"):
        raise HTTPException(404, "not_found")
    return RedirectResponse(f"{SITE_URL}/admin/" if path.strip("/") == "admin" else f"{SITE_URL}/", 302)
