import os
import tempfile
import uuid
from datetime import date, timedelta

os.environ["DATABASE_URL"] = f"sqlite:///{tempfile.mkdtemp()}/test.db"
os.environ["ADMIN_PASSWORD"] = "test-password"
os.environ.pop("TELEGRAM_BOT_TOKEN", None)

import pytest
from fastapi.testclient import TestClient

from backend import security, telegram
from main import app


@pytest.fixture
def client():
    security._hits.clear()
    with TestClient(app, follow_redirects=False) as c:
        yield c


@pytest.fixture
def admin(client):
    token = client.post("/api/admin/login", json={"username": "admin", "password": "test-password"}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


def body(**extra):
    return {"client_key": str(uuid.uuid4()), "kind": "trip", "name": "Dilnoza", "phone": "+998 90 123 45 67",
            "channel": "telegram", **extra}


def test_request_reaches_admin_and_owner(client, admin, monkeypatch):
    sent = []
    monkeypatch.setattr(telegram, "send", sent.append)
    plan = {"stops": [{"city": "samarkand", "nights": 2}], "level": "mid", "guide": True, "low": 400, "high": 510}
    response = client.post("/api/requests", json=body(plan=plan, people=2, message="Salom"))
    assert response.status_code == 201
    code = response.json()["code"]
    assert code in sent[0] and "samarkand (2 kecha)" in sent[0]
    row = client.get("/api/admin/requests", headers=admin, params={"q": code}).json()["items"][0]
    assert row["plan"] == plan and row["phone"] == "+998 90 123 45 67"


def test_retry_does_not_duplicate(client, admin):
    data = body(name="Takror")
    codes = {client.post("/api/requests", json=data).json()["code"] for _ in range(3)}
    assert len(codes) == 1
    assert client.get("/api/admin/requests", headers=admin, params={"q": "takror"}).json()["total"] == 1


@pytest.mark.parametrize("bad", [
    {"name": " "}, {"phone": "abc"}, {"phone": "123"}, {"kind": "x"}, {"people": 0}, {"client_key": "1"},
    {"start_date": (date.today() - timedelta(days=5)).isoformat()}, {"message": "a" * 2001},
])
def test_bad_input_is_rejected(client, bad):
    assert client.post("/api/requests", json=body(**bad)).status_code == 422


def test_bots_and_floods_are_stopped(client):
    assert client.post("/api/requests", json=body(website="spam")).status_code == 400
    statuses = [client.post("/api/requests", json=body()).status_code for _ in range(6)]
    assert statuses[-1] == 429


def test_status_shows_nothing_personal(client, admin):
    code = client.post("/api/requests", json=body()).json()["code"]
    row = client.get("/api/admin/requests", headers=admin, params={"q": code}).json()["items"][0]
    client.patch(f"/api/admin/requests/{row['id']}", headers=admin, json={"status": "confirmed", "note": "ichki"})
    public = client.get(f"/api/requests/{code.lower()}").json()
    assert public["status"] == "confirmed"
    assert set(public) == {"code", "kind", "status", "created_at"}
    assert client.get("/api/requests/NOPE").status_code == 404


@pytest.mark.parametrize("method,path", [
    ("GET", "/api/admin/requests"), ("PATCH", "/api/admin/requests/1"), ("DELETE", "/api/admin/requests/1"),
    ("GET", "/api/admin/export.csv"), ("PUT", "/api/admin/settings"), ("GET", "/api/admin/system"),
    ("POST", "/api/admin/telegram-test"),
])
def test_admin_needs_a_valid_token(client, method, path):
    for token in ("", "Bearer x", "Bearer 9999999999.abc", "Bearer ٣.x"):
        headers = {"Authorization": token.encode()} if token else {}
        assert client.request(method, path, headers=headers, json={}).status_code == 401


def test_expired_token_is_refused(client, monkeypatch):
    monkeypatch.setattr(security, "TOKEN_HOURS", -1)
    assert not security.token_valid(security.make_token())


def test_login_fails_closed(client, monkeypatch):
    assert client.post("/api/admin/login", json={"username": "admin", "password": "wrong"}).status_code == 401
    monkeypatch.setenv("ADMIN_PASSWORD", "")
    assert client.post("/api/admin/login", json={"username": "admin", "password": ""}).status_code == 503
    assert not security.token_valid(security.make_token())


def test_username_is_checked(client, monkeypatch):
    good = {"username": " Admin ", "password": "test-password"}
    assert client.post("/api/admin/login", json=good).status_code == 200
    assert client.post("/api/admin/login", json={**good, "username": "root"}).status_code == 401
    monkeypatch.setenv("ADMIN_USER", "dilnoza")
    assert client.post("/api/admin/login", json=good).status_code == 401


def test_password_guessing_is_limited(client):
    codes = [client.post("/api/admin/login", json={"username": "admin", "password": "x"}).status_code for _ in range(6)]
    assert codes == [401] * 5 + [429]


def test_delete_and_export(client, admin):
    code = client.post("/api/requests", json=body(name="=HYPERLINK(1)")).json()["code"]
    assert "'=HYPERLINK(1)" in client.get("/api/admin/export.csv", headers=admin).text
    row = client.get("/api/admin/requests", headers=admin, params={"q": code}).json()["items"][0]
    assert client.delete(f"/api/admin/requests/{row['id']}", headers=admin).status_code == 204
    assert client.get(f"/api/requests/{code}").status_code == 404


def test_contacts_are_public_after_saving(client, admin):
    saved = client.put("/api/admin/settings", headers=admin, json={"telegram": "@susambil_uz"})
    assert saved.status_code == 200
    assert client.get("/api/settings").json()["telegram"] == "susambil_uz"
    assert client.put("/api/admin/settings", headers=admin, json={"email": "javascript:x"}).status_code == 422


def test_old_pages_lead_to_the_site(client):
    assert client.get("/trips").headers["location"].endswith(".onrender.com/")
    assert client.get("/admin").headers["location"].endswith("/admin/")
    assert client.get("/api/none").status_code == 404


def test_only_our_site_may_call_from_a_browser(client):
    ok = client.get("/api/health", headers={"Origin": "https://susambil-travel.onrender.com"})
    assert ok.headers["access-control-allow-origin"] == "https://susambil-travel.onrender.com"
    assert "access-control-allow-origin" not in client.get("/api/health", headers={"Origin": "https://evil.example"}).headers
