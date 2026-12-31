import logging
import os
from pathlib import Path

from mcap.reader import make_reader

from app.models import Recording, RecordingFile, Topic

logger = logging.getLogger(__name__)

DEFAULT_DIR = Path(__file__).resolve().parents[2] / "data"
RECORDINGS_DIR = Path(os.environ.get("RECORDINGS_DIR", DEFAULT_DIR))


def find_recordings() -> list[Recording]:
    """Return every readable recording in the recordings folder."""
    recordings = [load_recording(path, files) for path, files in find_bags()]
    return [recording for recording in recordings if recording is not None]


def find_recording(recording_id: str) -> Recording | None:
    """Return one recording, or None if it is missing or damaged."""
    for path, files in find_bags():
        if path.name == recording_id:
            return load_recording(path, files)
    return None


def find_bags() -> list[tuple[Path, list[Path]]]:
    """Return the path and .mcap files of every bag in the recordings folder.

    A bag is one .mcap file, or a folder of .mcap files (how ROS 2 saves a bag).
    """
    bags = []
    for path in sorted(RECORDINGS_DIR.glob("*")):
        candidates = sorted(path.glob("*")) if path.is_dir() else [path]
        files = [file for file in candidates if file.suffix == ".mcap"]
        if files:
            bags.append((path, files))
    return bags


def load_recording(path: Path, files: list[Path]) -> Recording | None:
    """Read a recording, or return None if one of its files is damaged."""
    try:
        return read_recording(path, files)
    except Exception as error:  # one damaged file must not hide the others
        logger.warning("Skipping %s: could not read its index (%r)", path.name, error)
        return None


def read_recording(path: Path, files: list[Path]) -> Recording:
    """Read duration and topics from the index at the end of each file."""
    topics = {}
    start_times = []
    end_times = []

    for file in files:
        with file.open("rb") as stream:
            summary = make_reader(stream).get_summary()
        if summary is None or summary.statistics is None:
            raise ValueError(f"{file.name} has no index")

        if summary.statistics.message_count > 0:
            start_times.append(summary.statistics.message_start_time)
            end_times.append(summary.statistics.message_end_time)
        for channel in summary.channels.values():
            schema = summary.schemas.get(channel.schema_id)
            topics[channel.topic] = schema.name if schema else "unknown"

    nanoseconds = max(end_times, default=0) - min(start_times, default=0)
    return Recording(
        id=path.name,
        name=path.stem,
        duration_seconds=nanoseconds / 1e9,
        topics=[Topic(name=name, message_type=topics[name]) for name in sorted(topics)],
        files=[
            RecordingFile(id=file.name, format="mcap", size_bytes=file.stat().st_size)
            for file in files
        ],
    )
