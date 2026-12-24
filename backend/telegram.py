"""Telegram alerts about new requests."""
import os

import httpx


def configured() -> bool:
    return bool(os.getenv("TELEGRAM_BOT_TOKEN") and os.getenv("TELEGRAM_CHAT_ID"))


def send(text: str) -> bool:
    if not configured():
        return False
    try:
        response = httpx.post(
            f"https://api.telegram.org/bot{os.environ['TELEGRAM_BOT_TOKEN']}/sendMessage",
            json={"chat_id": os.environ["TELEGRAM_CHAT_ID"], "text": text[:4000]},
            timeout=10,
        )
    except httpx.HTTPError as error:
        # The exception text can contain the URL, and the URL contains the bot token.
        print(f"[susambil] Telegram alert failed: {type(error).__name__}")
        return False
    if response.status_code != 200:
        print(f"[susambil] Telegram alert failed: HTTP {response.status_code}")
    return response.status_code == 200
