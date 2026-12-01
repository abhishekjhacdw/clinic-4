# Local Backend Preview

Use a Python 3.10+ virtual environment. From the project root, install the
dependencies (including those needed for backend tests):

```sh
python -m pip install -r backend/requirements.txt
```

Start the API from the project root:

```sh
python -m uvicorn backend.api.main:app
```

`GET http://127.0.0.1:8000/api/health` returns HTTP 200 with
`{"status":"ok"}`. It checks API liveness only, not worker or database health.

Swagger UI (`/docs`), ReDoc (`/redoc`), and the OpenAPI schema
(`/openapi.json`) are disabled by default. To enable them for a local,
synthetic-only preview, start the API with:

```sh
CLINIC_DOCS_ENABLED=true python -m uvicorn backend.api.main:app
```

Run the worker from the project root in a separate terminal. The API does not
need to be running:

```sh
python -m backend.worker
```

The worker logs that it started, then exits successfully. Its `main()` entry
point is where durable job registration can be added later. It does not poll,
write data, contact external services, or send messages.

## Data and configuration boundary

This preview requires no environment variables, credentials, or database. Use
synthetic data only for local development and testing. SQLite is reserved for
local synthetic development and testing once persistence is added; it is not a
production store, and this scaffold does not create a database. Do not use
real patient data before clinic approval, or put protected health information
in URLs, local persistence, or general telemetry. Keep credentials out of
source and version control. Production hosting, storage, and messaging are
not selected by this scaffold.
