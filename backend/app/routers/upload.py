import os
import uuid
from typing import Literal

from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse

ALLOWED_MIME: tuple[Literal["image/jpeg", "image/png"], ...] = ("image/jpeg", "image/png")
MAX_SIZE_BYTES = 5 * 1024 * 1024
BASE_DIR = os.path.dirname(os.path.dirname(__file__))
MEDIA_DIR = os.path.join(BASE_DIR, "media")

router = APIRouter(tags=["upload"])

os.makedirs(MEDIA_DIR, exist_ok=True)

@router.post("/upload/image")
async def upload_image(image: UploadFile = File(...)):
    if image.content_type not in ALLOWED_MIME:
        raise HTTPException(status_code=400, detail="Only JPEG/PNG allowed")

    data = await image.read()
    if len(data) > MAX_SIZE_BYTES:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")

    ext = ".jpg" if image.content_type == "image/jpeg" else ".png"
    file_id = uuid.uuid4().hex
    filename = f"{file_id}{ext}"
    path = os.path.join(MEDIA_DIR, filename)

    with open(path, "wb") as f:
        f.write(data)

    url = f"/media/{filename}"
    return JSONResponse({"id": file_id, "url": url, "mime_type": image.content_type, "size_bytes": len(data)})
