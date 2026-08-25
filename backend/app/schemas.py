from enum import Enum
from typing import Any, Dict, Optional
from pydantic import BaseModel


class CategoryEnum(str, Enum):
    CLASSROOM = "Classroom"
    WASHROOM = "Washroom / Sanitation"
    SAFETY = "Infrastructure / Safety"


class InspectionResponse(BaseModel):
    is_valid_context: bool
    detected_environment: str
    assets_detected: Dict[str, Any]
    infrastructure_safety: Dict[str, Any]
    overall_status: str
    confidence: str
    notes: str
    latency_seconds: float