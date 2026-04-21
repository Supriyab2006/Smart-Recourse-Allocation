# routers/needs.py — Community needs CRUD

from fastapi import APIRouter, HTTPException
from models.schemas import Need, NeedCreate
from services.ai_matcher import classify_urgency
from typing import List
import database
import uuid
from datetime import datetime

router = APIRouter()


@router.post("/", response_model=Need)
async def create_need(need_data: NeedCreate):
    """
    Submit a new community need.
    AI automatically classifies urgency from description text.
    """
    # AI urgency classification — key differentiator!
    ai_urgency, ai_score = classify_urgency(need_data.description)

    need = Need(
        id=str(uuid.uuid4()),
        created_at=datetime.utcnow(),
        ai_urgency_score=ai_score,
        **need_data.dict()
    )
    # Override urgency if AI confidence is high
    if ai_score > 0.85:
        need.urgency = ai_urgency

    await database.save_need(need)
    return need


@router.get("/", response_model=List[Need])
async def list_needs(zone: str = None, status: str = "open"):
    """List all active needs, optionally filtered by zone."""
    return await database.get_needs(zone=zone, status=status)


@router.get("/{need_id}", response_model=Need)
async def get_need(need_id: str):
    need = await database.get_need(need_id)
    if not need:
        raise HTTPException(status_code=404, detail="Need not found")
    return need


@router.patch("/{need_id}/resolve")
async def resolve_need(need_id: str):
    """Mark a need as resolved."""
    await database.update_need_status(need_id, "resolved")
    return {"status": "resolved"}
