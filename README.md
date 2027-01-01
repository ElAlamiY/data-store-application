# Mini Data Store – Application

A tool for browsing and playing large ROSbag recordings stored in your own S3 bucket, without downloading whole files first. It is designed to run locally for one person, with an optional team mode that adds logins and project membership.

This repository contains the application code. The AWS infrastructure is defined in [data-store-infrastructure](https://github.com/ElAlamiY/data-store-infrastructure).

## Design

See [docs/architecture.md](docs/architecture.md) for the components, data model, access control, endpoints and message flows.

## Run it locally

You need Python 3.12 and Node.js 22.12 or newer. The commands are for macOS or Linux.

**1. Add recordings.** Put `.mcap` files, or ROS 2 bag folders containing them, in `data/` at the top of this repository. To use another folder, set `RECORDINGS_DIR` before starting the backend.

**2. Start the backend:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --reload-dir app
```

**3. Start the web app** in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. The API documentation is at http://localhost:8000/docs.
