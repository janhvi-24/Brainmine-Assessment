# ============================================================
# models.py — Pydantic Data Models
# ============================================================
#
# CONCEPT: Pydantic
# Pydantic is a Python library for data validation using type hints.
# You define the SHAPE of your data as a Python class.
# When data comes in, Pydantic automatically:
#   1. Checks that all required fields exist
#   2. Validates that values match the expected types
#   3. Sanitizes/strips whitespace
#   4. Raises clear errors if something is wrong
#
# CONCEPT: Type Hints (str, int, etc.)
# Python type hints like "name: str" tell Pydantic what type to expect.
# They're enforced at runtime by Pydantic (not just documentation).
#
# CONCEPT: Field()
# Pydantic's Field() adds extra validation rules like:
#   - min_length / max_length → enforce string length
#   - pattern → regex pattern the value must match
#   - description → documentation for the API
#
# CONCEPT: @field_validator
# A decorator that lets you write custom validation logic for a field.
# Runs after the basic type check passes.
#
# CONCEPT: BaseModel
# All Pydantic models inherit from BaseModel.
# This gives them automatic __init__, validation, .dict(), .json() etc.
# ============================================================

import re
from pydantic import BaseModel, EmailStr, Field, field_validator


class ContactFormInput(BaseModel):
    """
    This model defines what data we EXPECT to receive from the frontend
    when a user submits the contact form.

    FastAPI will automatically validate incoming JSON against this model.
    If any field is missing or invalid, FastAPI returns a 422 error automatically.
    """

    # str — must be a string
    # Field(min_length=2, max_length=100) — must be 2–100 characters
    # strip_whitespace is handled in the validator below
    name: str = Field(
        ...,                    # ... means this field is REQUIRED (no default)
        min_length=2,
        max_length=100,
        description="Full name of the user"
    )

    # EmailStr is a special Pydantic type that validates email format.
    # It checks for the presence of "@" and a valid domain structure.
    # Requires "email-validator" package to be installed.
    email: EmailStr = Field(
        ...,
        description="Valid email address"
    )

    # Phone number stored as string (not int) because:
    # 1. Phone numbers can start with 0 or +
    # 2. We don't do math on them
    # 3. We want to store the format the user typed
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

    # --------------------------------------------------------
    # FIELD VALIDATORS
    # These run after Pydantic's type check passes.
    # "mode='before'" means this runs BEFORE Pydantic's built-in validation.
    # --------------------------------------------------------

    @field_validator("name", mode="before")
    @classmethod
    def sanitize_name(cls, v: str) -> str:
        """Strip whitespace and ensure the name contains only letters/spaces."""
        v = v.strip()
        # re.match() tests if the string matches a regex pattern
        # ^ = start, [a-zA-Z\s] = letters and spaces only, + = one or more, $ = end
        if not re.match(r"^[a-zA-Z\s]+$", v):
            raise ValueError("Name must contain only letters and spaces")
        return v

    @field_validator("phone_number", mode="before")
    @classmethod
    def sanitize_phone(cls, v: str) -> str:
        """Strip whitespace and validate phone number format."""
        v = v.strip()
        # Allows optional leading +, then digits only
        # \+? = optional +, \d = digit, {7,15} = 7 to 15 times
        if not re.match(r"^\+?\d{7,15}$", v):
            raise ValueError("Phone number must be 7–15 digits, optionally starting with +")
        return v

    @field_validator("message", mode="before")
    @classmethod
    def sanitize_message(cls, v: str) -> str:
        """Strip whitespace from message."""
        return v.strip()


class ContactFormResponse(BaseModel):
    """
    This model defines what we SEND BACK to the frontend after a submission.
    
    CONCEPT: Response Model
    Separating input/output models is best practice — the response
    might include fields the input doesn't have (like id, created_at).
    """
    success: bool
    message: str
    data: dict | None = None  # Optional: include the saved record if successful


class ContactRecord(BaseModel):
    """
    Represents a full record as stored in the database.
    Used when fetching all submissions for the display page.
    """
    id: int
    name: str
    email: str
    phone_number: str
    message: str
    created_at: str | None = None  # Supabase auto-populates this