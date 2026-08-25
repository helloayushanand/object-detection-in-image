import os
from pathlib import Path

from dotenv import load_dotenv


BACKEND_DIRECTORY = Path(__file__).resolve().parent.parent
ENV_FILE = BACKEND_DIRECTORY / ".env"

load_dotenv(ENV_FILE)


def get_boolean_environment_variable(
    name: str,
    default: bool = False,
) -> bool:
    value = os.getenv(name)

    if value is None:
        return default

    return value.strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }


class Settings:
    # Gemini configuration
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv(
        "GEMINI_MODEL",
        "gemini-3.5-flash",
    )

    # Shared demonstration account
    DEMO_USERNAME: str = os.getenv("DEMO_USERNAME", "")
    DEMO_PASSWORD: str = os.getenv("DEMO_PASSWORD", "")

    # Signed session configuration
    SESSION_SECRET: str = os.getenv("SESSION_SECRET", "")
    SESSION_COOKIE_NAME: str = os.getenv(
        "SESSION_COOKIE_NAME",
        "school_inspection_session",
    )
    SESSION_MAX_AGE_SECONDS: int = int(
        os.getenv("SESSION_MAX_AGE_SECONDS", "28800")
    )

    # Frontend and cookie configuration
    FRONTEND_URL: str = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173",
    )
    COOKIE_SECURE: bool = get_boolean_environment_variable(
        "COOKIE_SECURE",
        False,
    )

    def validate_authentication_settings(self) -> None:
        missing_settings = []

        if not self.DEMO_USERNAME:
            missing_settings.append("DEMO_USERNAME")

        if not self.DEMO_PASSWORD:
            missing_settings.append("DEMO_PASSWORD")

        if not self.SESSION_SECRET:
            missing_settings.append("SESSION_SECRET")

        if missing_settings:
            raise RuntimeError(
                "Missing authentication environment variables: "
                + ", ".join(missing_settings)
            )


settings = Settings()