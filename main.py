"""The old Render web service. Everything now lives on the static site, so this only forwards visitors there."""
import os

from fastapi import FastAPI
from fastapi.responses import RedirectResponse

SITE_URL = os.getenv("SITE_URL", "https://susambil-travel.onrender.com").rstrip("/")
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/{path:path}")
def forward(path: str):
    return RedirectResponse(f"{SITE_URL}/", status_code=302)
