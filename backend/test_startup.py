"""Verify the local API and worker startup contracts."""

import asyncio
import logging

from httpx import ASGITransport, AsyncClient
from pytest import LogCaptureFixture, fail

from backend.api.main import app
from backend.worker import main


def test_health_returns_only_liveness() -> None:
    """3ad043fc48df4822b1b2330a8c7d0dd8 / TASK-001 / AC-001.

    Verify that the imported app serves 200 with only the fixed status.
    """

    async def request_health() -> None:
        async with AsyncClient(
            transport=ASGITransport(app=app),
            base_url="http://localhost",
        ) as client:
            response = await client.get("/api/health")

        if response.status_code != 200:
            fail(f"Expected HTTP 200, got {response.status_code}.")
        payload = response.json()
        if payload != {"status": "ok"}:
            fail(f"Unexpected liveness payload: {payload!r}.")

    asyncio.run(request_health())


def test_worker_entry_point_runs_without_jobs(
    caplog: LogCaptureFixture,
) -> None:
    """3ad043fc48df4822b1b2330a8c7d0dd8 / TASK-001 / AC-001.

    Verify that worker startup returns and reports no registered jobs.
    """
    with caplog.at_level(logging.INFO, logger="backend.worker"):
        main()

    if caplog.messages != [
        "Worker started; no durable jobs are registered.",
    ]:
        fail(f"Unexpected worker startup messages: {caplog.messages!r}.")
