"""Provide the separate worker entry point for the local preview."""

import logging

logger = logging.getLogger(__name__)


def main() -> None:
    """Start the worker scaffold without registering or running jobs."""
    logger.info("Worker started; no durable jobs are registered.")


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    main()
