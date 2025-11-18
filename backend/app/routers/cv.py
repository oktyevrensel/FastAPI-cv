import os
import uuid
from typing import List, Optional

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

try:
    from docx import Document
    from docx.shared import Pt, Inches
except Exception:
    Document = None

BASE_DIR = os.path.dirname(os.path.dirname(__file__))
MEDIA_DIR = os.path.join(BASE_DIR, "media")
os.makedirs(MEDIA_DIR, exist_ok=True)


class Experience(BaseModel):
    company: str
    role: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    description: Optional[str] = None


class Education(BaseModel):
    school: str
    degree: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None


class Personal(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class CVRequest(BaseModel):
    personal: Personal
    summary: Optional[str] = Field(default=None, description="Short professional summary")
    experience: List[Experience] = Field(default_factory=list)
    education: List[Education] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    photo_url: Optional[str] = None
    template: Optional[str] = None


router = APIRouter(tags=["cv"])


@router.post("/cv/generate")
async def generate_cv(payload: CVRequest):
    if Document is None:
        raise HTTPException(status_code=500, detail="python-docx not available")

    doc = Document()

    tmpl = (payload.template or "classic").lower()
    doc.add_heading(payload.personal.name.strip(), level=0)

    contact_parts: List[str] = []
    if payload.personal.email:
        contact_parts.append(payload.personal.email)
    if payload.personal.phone:
        contact_parts.append(payload.personal.phone)
    if payload.personal.address:
        contact_parts.append(payload.personal.address)
    if contact_parts:
        p = doc.add_paragraph(" | ".join(contact_parts))
        p.runs[0].font.size = Pt(10)

    if payload.photo_url and payload.photo_url.startswith("/media/"):
        filename = payload.photo_url.split("/media/")[-1]
        photo_path = os.path.join(MEDIA_DIR, filename)
        if os.path.exists(photo_path):
            try:
                doc.add_picture(photo_path, width=Inches(1.5))
            except Exception:
                pass

    if payload.summary:
        doc.add_heading("Özet", level=1)
        doc.add_paragraph(payload.summary.strip())

    if payload.experience:
        doc.add_heading("Deneyim", level=1)
        for exp in payload.experience:
            title = f"{exp.role} - {exp.company}"
            date = "".join([
                exp.start_date or "",
                " - " if exp.start_date or exp.end_date else "",
                exp.end_date or "",
            ])
            if tmpl == "modern":
                doc.add_paragraph(title)
            else:
                doc.add_paragraph(title, style="List Bullet")
            if date:
                doc.add_paragraph(date)
            if exp.description:
                doc.add_paragraph(exp.description)

    if payload.education:
        doc.add_heading("Eğitim", level=1)
        for edu in payload.education:
            title = f"{edu.degree or ''} - {edu.school}".strip(" -")
            date = "".join([
                edu.start_date or "",
                " - " if edu.start_date or edu.end_date else "",
                edu.end_date or "",
            ])
            if tmpl == "compact":
                doc.add_paragraph(title)
            else:
                doc.add_paragraph(title, style="List Bullet")
            if date:
                doc.add_paragraph(date)

    if payload.skills:
        doc.add_heading("Yetenekler", level=1)
        if tmpl == "modern":
            for s in payload.skills:
                doc.add_paragraph(s, style="List Bullet")
        else:
            doc.add_paragraph(", ".join(payload.skills))

    file_id = uuid.uuid4().hex
    filename = f"cv_{file_id}.docx"
    out_path = os.path.join(MEDIA_DIR, filename)
    if tmpl == "compact":
        for p in doc.paragraphs:
            for r in p.runs:
                r.font.size = Pt(10)
    doc.save(out_path)

    url = f"/media/{filename}"
    return JSONResponse({"id": file_id, "url": url})