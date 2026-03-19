import os
import uuid
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent
UPLOADS_DIR = PROJECT_ROOT / os.getenv("UPLOADS_DIR", "uploads")
ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "gif", "webp"}


def ensure_uploads_dir():
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


def save_upload(file_content: bytes, original_filename: str) -> str:
    """Save file to local uploads dir; return relative path for DB. Swap with S3 later if needed."""
    ensure_uploads_dir()
    ext = (Path(original_filename).suffix or ".jpg").lstrip(".").lower()
    if ext not in ALLOWED_EXTENSIONS:
        ext = "jpg"
    name = f"{uuid.uuid4().hex}.{ext}"
    path = UPLOADS_DIR / name
    path.write_bytes(file_content)
    return f"uploads/{name}"
