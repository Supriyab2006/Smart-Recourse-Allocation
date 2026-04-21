# routers/matches.py — Match API endpoints

from fastapi import APIRouter, HTTPException, Depends
from models.schemas import MatchRequest, MatchResult
from services.ai_matcher import rank_volunteers
from typing import List
import database   # your DB module (Firebase / SQLAlchemy)

router = APIRouter()


@router.post("/", response_model=List[MatchResult])
async def get_matches(request: MatchRequest):
    """
    Main matching endpoint.
    POST /api/matches  { "need_id": "...", "top_k": 5 }
    Returns ranked list of volunteer matches with scores.
    """
    need = await database.get_need(request.need_id)
    if not need:
        raise HTTPException(status_code=404, detail="Need not found")

    # Only consider available volunteers in that region
    volunteers = await database.get_available_volunteers(zone=need.zone)

    if not volunteers:
        return []

    matches = rank_volunteers(
        need=need,
        volunteers=volunteers,
        weights=request.weights,
        top_k=request.top_k
    )
    return matches


@router.post("/{match_id}/assign")
async def assign_volunteer(need_id: str, volunteer_id: str):
    """
    Confirm a match and notify the volunteer via FCM push notification.
    """
    await database.create_assignment(need_id, volunteer_id)
    await send_push_notification(volunteer_id, need_id)
    return {"status": "assigned", "need_id": need_id, "volunteer_id": volunteer_id}


async def send_push_notification(volunteer_id: str, need_id: str):
    """Send FCM push notification to volunteer's device."""
    # In production: use firebase_admin.messaging
    print(f"Notifying volunteer {volunteer_id} about need {need_id}")
