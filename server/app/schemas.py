from pydantic import BaseModel, EmailStr, Field


class ContactRequest(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    company: str = Field(default="", max_length=150)
    phone: str = Field(default="", max_length=30)
    email: EmailStr
    message: str = Field(min_length=1, max_length=5000)

    turnstile_token: str = Field(
        min_length=1,
        max_length=2048
    )