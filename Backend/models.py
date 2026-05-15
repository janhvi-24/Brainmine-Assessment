import re
from pydantic import BaseModel, EmailStr, Field, field_validator


class ContactFormInput(BaseModel):
    name: str = Field(
        ...,                    
        min_length=2,
        max_length=100,
        description="Full name of the user"
    )
    email: EmailStr = Field(
        ...,
        description="Valid email address"
    )
    phone_number: str = Field(
        ...,
        min_length=7,
        max_length=15,
        description="Phone number (7–15 digits)"
    )

    message: str = Field(
        ...,
        min_length=10,
        max_length=1000,
        description="Message (10–1000 characters)"
    )

    @field_validator("name", mode="before")
    @classmethod
    def sanitize_name(cls, v: str) -> str:
        v = v.strip()
        if not re.match(r"^[a-zA-Z\s]+$", v):
            raise ValueError("Name must contain only letters and spaces")
        return v

    @field_validator("phone_number", mode="before")
    @classmethod
    def sanitize_phone(cls, v: str) -> str:
        v = v.strip()
        if not re.match(r"^\+?\d{7,15}$", v):
            raise ValueError("Phone number must be 7–15 digits, optionally starting with +")
        return v

    @field_validator("message", mode="before")
    @classmethod
    def sanitize_message(cls, v: str) -> str:
        return v.strip()


class ContactFormResponse(BaseModel):
    success: bool
    message: str
    data: dict | None = None  


class ContactRecord(BaseModel):
    id: int
    name: str
    email: str
    phone_number: str
    message: str
    created_at: str | None = None  