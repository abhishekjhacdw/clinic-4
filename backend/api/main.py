"""Expose the FastAPI application for the local clinic preview."""

from typing import Literal

from fastapi import FastAPI, status
from pydantic import BaseModel
from pydantic_settings import BaseSettings, SettingsConfigDict


class ApiSettings(BaseSettings):
    """Configure documentation for the local API preview."""

    model_config = SettingsConfigDict(env_prefix="CLINIC_")
    docs_enabled: bool = False


class HealthResponse(BaseModel):
    """Represent the API liveness response."""

    status: Literal["ok"]


_settings = ApiSettings()
app = FastAPI(
    docs_url="/docs" if _settings.docs_enabled else None,
    redoc_url="/redoc" if _settings.docs_enabled else None,
    openapi_url="/openapi.json" if _settings.docs_enabled else None,
)


@app.get(
    "/api/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
    summary="Check API liveness",
    description="Report liveness without probing external dependencies.",
    tags=["health"],
)
async def health() -> HealthResponse:
    """Return the fixed liveness status."""
    return HealthResponse(status="ok")
