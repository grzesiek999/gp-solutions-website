import json
import logging
import urllib.parse
import urllib.request

from app.config import settings


logger = logging.getLogger(__name__)

VERIFY_URL = (
    "https://challenges.cloudflare.com/turnstile/v0/siteverify"
)

ALLOWED_HOSTNAMES = {
    "gpitsolutions.pl",
    "www.gpitsolutions.pl",
}


def verify_turnstile(token: str) -> bool:
    data = urllib.parse.urlencode({
        "secret": settings.TURNSTILE_SECRET_KEY,
        "response": token,
    }).encode("utf-8")

    request = urllib.request.Request(
        VERIFY_URL,
        data=data,
        headers={
            "Content-Type": "application/x-www-form-urlencoded"
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            result = json.loads(response.read())

        if not result.get("success"):
            logger.warning(
                "Turnstile verification failed: %s",
                result.get("error-codes", [])
            )
            return False

        if settings.TURNSTILE_TEST_MODE:
            return True

        if result.get("hostname") not in ALLOWED_HOSTNAMES:
            logger.warning("Invalid Turnstile hostname")
            return False

        if result.get("action") != "contact":
            logger.warning("Invalid Turnstile action")
            return False

        return True

    except Exception:
        logger.exception("Turnstile verification error")
        return False