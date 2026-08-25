import logging

from fastapi import (
    Depends,
    FastAPI,
    File,
    Form,
    HTTPException,
    Request,
    UploadFile,
    status,
)
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from app.auth import (
    clear_authenticated_session,
    create_authenticated_session,
    credentials_are_valid,
    get_current_session,
)
from app.config import settings
from app.schemas import (
    AuthenticationResponse,
    InspectionResponse,
    LoginRequest,
)
from app.services import analyze_inspection_image


logger = logging.getLogger(__name__)

MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024

VALID_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}

VALID_CATEGORIES = {
    "Classroom",
    "Washroom & Sanitation",
    "Infrastructure & Safety",
}


app = FastAPI(
    title="AI School Inspection API",
    version="1.1.0",
    description=(
        "Backend service for automated infrastructure and safety "
        "assessment using the Gemini vision-language model."
    ),
)


app.add_middleware(
    SessionMiddleware,
    secret_key=settings.SESSION_SECRET or "local-development-only-secret",
    session_cookie=settings.SESSION_COOKIE_NAME,
    max_age=settings.SESSION_MAX_AGE_SECONDS,
    same_site="lax",
    https_only=settings.COOKIE_SECURE,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.on_event("startup")
def validate_application_configuration() -> None:
    settings.validate_authentication_settings()

    if not settings.GEMINI_API_KEY:
        logger.warning(
            "GEMINI_API_KEY is not configured. "
            "Authentication will work, but inspections will fail."
        )


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "api_key_configured": bool(settings.GEMINI_API_KEY),
        "authentication_configured": bool(
            settings.DEMO_USERNAME
            and settings.DEMO_PASSWORD
            and settings.SESSION_SECRET
        ),
    }


@app.post(
    "/api/v1/auth/login",
    response_model=AuthenticationResponse,
)
def login(
    login_request: LoginRequest,
    request: Request,
):
    username = login_request.username.strip()

    if not credentials_are_valid(
        username=username,
        password=login_request.password,
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )

    create_authenticated_session(
        request=request,
        username=username,
    )

    return AuthenticationResponse(
        authenticated=True,
        username=username,
        message="Login successful.",
    )


@app.get(
    "/api/v1/auth/me",
    response_model=AuthenticationResponse,
)
def get_authentication_status(
    current_session: dict = Depends(get_current_session),
):
    return AuthenticationResponse(
        authenticated=True,
        username=current_session["username"],
    )


@app.post(
    "/api/v1/auth/logout",
    response_model=AuthenticationResponse,
)
def logout(request: Request):
    clear_authenticated_session(request)

    return AuthenticationResponse(
        authenticated=False,
        message="Logout successful.",
    )


@app.post(
    "/api/v1/inspect",
    response_model=InspectionResponse,
)
async def inspect_infrastructure(
    category: str = Form(...),
    file: UploadFile = File(...),
    current_session: dict = Depends(get_current_session),
):
    if not settings.GEMINI_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="The image-analysis service is not configured.",
        )

    if file.content_type not in VALID_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Invalid file type '{file.content_type}'. "
                "Supported types are JPG, PNG, and WEBP."
            ),
        )

    category_clean = category.strip()

    if category_clean not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid inspection category.",
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The uploaded image is empty.",
        )

    if len(image_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="The uploaded image exceeds the 10 MB limit.",
        )

    try:
        return await analyze_inspection_image(
            image_bytes=image_bytes,
            category=category_clean,
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception(
            "Inspection processing failed for user %s.",
            current_session["username"],
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "The inspection could not be completed. "
                "Please try another image or try again later."
            ),
        )