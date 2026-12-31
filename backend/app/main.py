from fastapi import FastAPI, HTTPException

from app.models import Recording
from app.recordings import find_recording, find_recordings

app = FastAPI(title="Mini Data Store")


@app.get("/health")
def health():
    """Report whether the API is running."""
    return {"status": "ok"}


@app.get("/recordings")
def list_recordings() -> list[Recording]:
    """List all recordings with their duration, topics and files."""
    return find_recordings()


@app.get("/recordings/{recording_id}")
def get_recording(recording_id: str) -> Recording:
    """Show one recording."""
    recording = find_recording(recording_id)
    if recording is None:
        raise HTTPException(status_code=404, detail="Recording not found")
    return recording
