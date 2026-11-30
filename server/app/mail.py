import smtplib
import ssl

from email.message import EmailMessage
from email.policy import SMTP
from email.utils import formatdate, make_msgid, formataddr
from app.config import settings


def send_email(
    subject: str,
    body: str,
    to: str,
    reply_to: str | None = None
) -> None:

    message = EmailMessage(policy=SMTP)

    message["From"] = formataddr(
        ("GP IT Solutions", settings.SMTP_USERNAME)
    )

    message["To"] = to
    message["Subject"] = subject
    message["Date"] = formatdate(localtime=True)
    message["Message-ID"] = make_msgid()

    if reply_to:
        message["Reply-To"] = reply_to

    message.set_content(
        body,
        subtype="plain",
        charset="utf-8",
        cte="quoted-printable"
    )

    with smtplib.SMTP(
        settings.SMTP_HOST,
        settings.SMTP_PORT,
        timeout=15
    ) as server:

        server.ehlo()

        server.starttls(
            context=ssl.create_default_context()
        )

        server.ehlo()

        server.login(
            settings.SMTP_USERNAME,
            settings.SMTP_PASSWORD
        )

        server.send_message(message)