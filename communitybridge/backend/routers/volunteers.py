# routers/volunteers.py — Volunteer registration and management

from fastapi import APIRouter, HTTPException
from models.schemas import Volunteer, VolunteerCreate
from services.ai_matcher import get_embedding
from typing import List
import database
import uuid

router = APIRouter()


@router.post("/", response_model=Volunteer)
async def register_volunteer(vol_data: VolunteerCreate):
    """
    Register a new volunteer.
    We immediately compute and cache the skill embedding so
    matching is fast at query time (embeddings are expensive to compute).
    """
    skill_text = "Skills: " + ", ".join(vol_data.skills)
    embedding = get_embedding(skill_text)   # Gemini call here

    volunteer = Volunteer(
        id=str(uuid.uuid4()),
        embedding=embedding,
        **vol_data.dict()
    )
    await database.save_volunteer(volunteer)
    return volunteer


@router.get("/", response_model=List[Volunteer])
async def list_volunteers(zone: str = None, available_only: bool = True):
    return await database.get_volunteers(zone=zone, available_only=available_only)


@router.patch("/{volunteer_id}/availability")
async def set_availability(volunteer_id: str, is_available: bool):
    """Toggle volunteer availability (e.g. when they go on assignment)."""
    await database.update_volunteer_availability(volunteer_id, is_available)
    return {"status": "updated"}


@router.patch("/{volunteer_id}/reliability")
async def update_reliability(volunteer_id: str, completed: bool):
    """
    Called after each assignment. Updates reliability score using
    exponential moving average so recent behaviour matters more.
    """
    volunteer = await database.get_volunteer(volunteer_id)
    alpha = 0.3   # weight for latest result
    new_score = alpha * (1.0 if completed else 0.0) + (1 - alpha) * volunteer.reliability_score
    await database.update_volunteer_reliability(volunteer_id, round(new_score, 3))
    return {"reliability_score": round(new_score, 3)}
