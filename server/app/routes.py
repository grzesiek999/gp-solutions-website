import logging

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.schemas import ContactRequest
from app.mail import send_email
from app.turnstile import verify_turnstile


router = APIRouter(prefix="/api")
logger = logging.getLogger(__name__)


@router.post("/contact")
def contact(request: ContactRequest):

    if not verify_turnstile(request.turnstile_token):
        raise HTTPException(
            status_code=403,
            detail="Nie udało się zweryfikować formularza."
        )

    body = (
        f"Imię i nazwisko: {request.full_name}\n"
        f"Nazwa firmy: {request.company}\n"
        f"Telefon: {request.phone}\n"
        f"Email: {request.email}\n\n"
        f"Wiadomość:\n\n{request.message}"
    )

    try:
        send_email(
            subject="GP IT Solutions wiadomość z formularza kontaktowego",
            body=body,
            to=settings.MAIL_TO,
            reply_to=request.email
        )

        return {
            "message": "Wiadomość została wysłana pomyślnie."
        }

    except Exception:
        logger.exception("Błąd wysyłania wiadomości")

        raise HTTPException(
            status_code=500,
            detail="Nie udało się wysłać wiadomości."
        )