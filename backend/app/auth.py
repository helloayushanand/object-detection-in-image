import hmac
from typing import Dict

from fastapi import HTTPException, Request, status

from app.config import settings


SESSION_AUTHENTICATED_KEY = "authenticated"
SESSION_USERNAME_KEY = "username"


def credentials_are_valid(
    username: str,
    password: str,
) -> bool:
    username_matches = hmac.compare_digest(
        username,
        settings.DEMO_USERNAME,
    )
    password_matches = hmac.compare_digest(
        password,
        settings.DEMO_PASSWORD,
    )

    return username_matches and password_matches


def create_authenticated_session(
    request: Request,
    username: str,
) -> None:
    request.session.clear()
    request.session[SESSION_AUTHENTICATED_KEY] = True
    request.session[SESSION_USERNAME_KEY] = username


def clear_authenticated_session(request: Request) -> None:
    request.session.clear()


def get_current_session(request: Request) -> Dict[str, str]:
    is_authenticated = request.session.get(
        SESSION_AUTHENTICATED_KEY,
        False,
    )
    username = request.session.get(SESSION_USERNAME_KEY)

    if not is_authenticated or not username:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    return {
        "username": username,
    }