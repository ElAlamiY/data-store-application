from fastapi import FastAPI

from app.models import Recording
from app.recordings import find_recordings

app = FastAPI(title="Mini Data Store")


@app.get("/health")
def health():
    """Report whether the API is running."""
    return {"status": "ok"}


@app.get("/recordings")
def list_recordings() -> list[Recording]:
    """List all recordings with their duration, topics and files."""
    return find_recordings()
