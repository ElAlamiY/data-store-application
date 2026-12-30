# Mini Data Store – Application

A tool for browsing and playing large ROSbag recordings stored in your own S3 bucket, without downloading whole files first. It is designed to run locally for one person, with an optional team mode that adds logins and project membership.

This repository contains the application code. The AWS infrastructure is defined in [data-store-infrastructure](https://github.com/ElAlamiY/data-store-infrastructure).

## Design

See [docs/architecture.md](docs/architecture.md) for the components, data model, access control, endpoints and message flows.

## Run the backend locally

You need Python 3.12. On macOS or Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --reload-dir app
```

Put `.mcap` files, or ROS 2 bag folders containing them, in `data/` at the top of this repository. To use another folder, set `RECORDINGS_DIR` before starting the server.

Then open http://localhost:8000/docs to see and try the API.
