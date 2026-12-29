# Mini Data Store – Application

A tool for browsing and playing large ROSbag recordings stored in your own S3 bucket, without downloading whole files first. It is designed to run locally for one person, with an optional team mode that adds logins and project membership.

This repository contains the application code. The AWS infrastructure is defined in [data-store-infrastructure](https://github.com/ElAlamiY/data-store-infrastructure).

**Status:** early development. The backend runs locally and has a health check endpoint; listing recordings is next. S3 access, the player and team mode are planned.

## Design

See [docs/architecture.md](docs/architecture.md) for the components, data model, access control, endpoints, message flows and planned phases.

## Run the backend locally

You need Python 3.12. On macOS or Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --reload-dir app
```

Then open http://localhost:8000/docs to see and try the API.
