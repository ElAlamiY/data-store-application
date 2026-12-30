from pydantic import BaseModel


class Topic(BaseModel):
    name: str
    message_type: str


class RecordingFile(BaseModel):
    id: str
    format: str
    size_bytes: int


class Recording(BaseModel):
    id: str
    name: str
    project_id: str = "default"
    owner_id: str = "local"
    duration_seconds: float
    topics: list[Topic]
    files: list[RecordingFile]
