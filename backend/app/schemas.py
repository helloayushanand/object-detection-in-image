from enum import Enum
from typing import Any, Dict

from pydantic import BaseModel, Field


class CategoryEnum(str, Enum):
    CLASSROOM = "Classroom"
    WASHROOM = "Washroom & Sanitation"
    SAFETY = "Infrastructure & Safety"


class LoginRequest(BaseModel):
    username: str = Field(
        ...,
        min_length=1,
        max_length=100,
    )
    password: str = Field(
        ...,
        min_length=1,
        max_length=200,
    )


class AuthenticationResponse(BaseModel):
    authenticated: bool
    username: str | None = None
    message: str | None = None


class InspectionResponse(BaseModel):
    is_valid_context: bool
    detected_environment: str
    assets_detected: Dict[str, Any]
    infrastructure_safety: Dict[str, Any]
    overall_status: str
    confidence: str
    notes: str
    latency_seconds: float