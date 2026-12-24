"""Admin sign-in tokens and per-visitor rate limits."""
import hashlib
import hmac
import os
import secrets
import time
from collections import defaultdict, deque

from fastapi import Header, HTTPException, Request

TOKEN_HOURS = 12


def admin_password() -> str:
    return os.getenv("ADMIN_PASSWORD", "")


def admin_user() -> str:
    return os.getenv("ADMIN_USER", "").strip() or "admin"


def password_is_weak() -> bool:
    password = admin_password()
    return len(password) < 12 or password.isdigit() or "admin" in password.lower()


def _sign(expires: str) -> str:
    # Keyed by the password, so changing it signs everyone out.
    return hmac.new(admin_password().encode(), f"susambil:{admin_user()}:{expires}".encode(), hashlib.sha256).hexdigest()


def make_token() -> str:
    expires = str(int(time.time()) + TOKEN_HOURS * 3600)
    return f"{expires}.{_sign(expires)}"


def token_valid(token: str) -> bool:
    expires, _, signature = token.partition(".")
    if not admin_password() or not (expires.isascii() and expires.isdigit()):
        return False
    return hmac.compare_digest(signature.encode(), _sign(expires).encode()) and int(expires) > time.time()


def login_matches(username: str, password: str) -> bool:
    user_ok = secrets.compare_digest(username.strip().lower().encode(), admin_user().lower().encode())
    password_ok = secrets.compare_digest(password.encode(), admin_password().encode())
    return bool(admin_password()) and user_ok and password_ok


def require_admin(authorization: str = Header("")) -> None:
    if not token_valid(authorization.removeprefix("Bearer ").strip()):
        raise HTTPException(401, "sign_in_required")


_hits: dict[tuple[str, str], deque] = defaultdict(deque)


def visitor_ip(request: Request) -> str:
    # Render sits behind Cloudflare, which overwrites this header, so visitors can't forge it there.
    return request.headers.get("cf-connecting-ip") or (request.client.host if request.client else "unknown")


def rate_limit(scope: str, calls: int, seconds: int):
    def check(request: Request) -> None:
        now = time.monotonic()
        if len(_hits) > 20000:
            _hits.clear()
        hits = _hits[(scope, visitor_ip(request))]
        while hits and now - hits[0] > seconds:
            hits.popleft()
        if len(hits) >= calls:
            raise HTTPException(429, "too_many_requests")
        hits.append(now)
    return check
