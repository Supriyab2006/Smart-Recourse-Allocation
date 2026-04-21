# backend/database.py
# Database layer — uses in-memory storage for hackathon demo
# Replace with real Firebase Firestore calls for production
#
# HOW TO SWITCH TO REAL FIREBASE:
# 1. pip install firebase-admin
# 2. Put your firebase credentials JSON in backend/
# 3. Uncomment the Firebase sections below

import uuid
from typing import List, Optional
from models.schemas import Need, Volunteer
from datetime import datetime

# ── In-memory storage (works for demo without Firebase) ──────
_needs: dict = {}
_volunteers: dict = {}
_assignments: list = []

# ── Seed with demo data so the app looks alive immediately ───
def seed_demo_data():
    demo_volunteers = [
        {"id": "v1", "name": "Priya Sharma",  "skills": ["food distribution", "logistics"],     "zone": "Koramangala", "latitude": 12.9352, "longitude": 77.6245, "email": "priya@demo.com", "phone": "9900000001", "availability": "always",   "is_available": True,  "reliability_score": 0.92, "past_assignments": 12, "embedding": None},
        {"id": "v2", "name": "Rajan Menon",   "skills": ["elder care", "first aid"],             "zone": "HSR Layout",  "latitude": 12.9116, "longitude": 77.6389, "email": "rajan@demo.com", "phone": "9900000002", "availability": "always",   "is_available": True,  "reliability_score": 0.88, "past_assignments": 9,  "embedding": None},
        {"id": "v3", "name": "Aisha Khan",    "skills": ["teaching", "english", "math"],         "zone": "Whitefield",  "latitude": 12.9698, "longitude": 77.7500, "email": "aisha@demo.com", "phone": "9900000003", "availability": "weekends", "is_available": True,  "reliability_score": 0.85, "past_assignments": 7,  "embedding": None},
        {"id": "v4", "name": "Dev Prasad",    "skills": ["sanitation", "field operations"],      "zone": "BTM Layout",  "latitude": 12.9166, "longitude": 77.6101, "email": "dev@demo.com",   "phone": "9900000004", "availability": "weekdays", "is_available": False, "reliability_score": 0.75, "past_assignments": 5,  "embedding": None},
        {"id": "v5", "name": "Sneha Rao",     "skills": ["medical", "counselling", "first aid"], "zone": "Jayanagar",   "latitude": 12.9254, "longitude": 77.5933, "email": "sneha@demo.com", "phone": "9900000005", "availability": "always",   "is_available": True,  "reliability_score": 0.95, "past_assignments": 14, "embedding": None},
        {"id": "v6", "name": "Kiran Nair",    "skills": ["transport", "delivery", "logistics"],  "zone": "Indiranagar", "latitude": 12.9719, "longitude": 77.6412, "email": "kiran@demo.com", "phone": "9900000006", "availability": "always",   "is_available": True,  "reliability_score": 0.70, "past_assignments": 3,  "embedding": None},
    ]
    for v in demo_volunteers:
        _volunteers[v["id"]] = v

    demo_needs = [
        {"id": "n1", "title": "Emergency food kits — Koramangala", "description": "120 families have had no food for 2 days, urgent help needed", "category": "food",       "zone": "Koramangala", "latitude": 12.9352, "longitude": 77.6245, "urgency": "critical", "people_affected": 120, "skills_required": ["food distribution", "logistics"],     "volunteers_assigned": 3, "volunteers_needed": 8, "status": "open", "ai_urgency_score": 0.96, "created_at": datetime.utcnow().isoformat()},
        {"id": "n2", "title": "Elder care check-ins — HSR Layout",  "description": "40 elderly residents need daily check-ins and meals",          "category": "elder_care", "zone": "HSR Layout",  "latitude": 12.9116, "longitude": 77.6389, "urgency": "critical", "people_affected": 40,  "skills_required": ["elder care", "first aid"],             "volunteers_assigned": 1, "volunteers_needed": 5, "status": "open", "ai_urgency_score": 0.91, "created_at": datetime.utcnow().isoformat()},
        {"id": "n3", "title": "Free tutoring camp — Whitefield",    "description": "60 children need tutoring support for exams",                  "category": "education",  "zone": "Whitefield",  "latitude": 12.9698, "longitude": 77.7500, "urgency": "high",     "people_affected": 60,  "skills_required": ["teaching", "math", "english"],         "volunteers_assigned": 4, "volunteers_needed": 6, "status": "open", "ai_urgency_score": 0.76, "created_at": datetime.utcnow().isoformat()},
        {"id": "n4", "title": "Sanitation drive — BTM Layout",      "description": "Community sanitation needed at 2 locations",                   "category": "sanitation", "zone": "BTM Layout",  "latitude": 12.9166, "longitude": 77.6101, "urgency": "high",     "people_affected": 200, "skills_required": ["sanitation", "field operations"],       "volunteers_assigned": 2, "volunteers_needed": 4, "status": "open", "ai_urgency_score": 0.82, "created_at": datetime.utcnow().isoformat()},
    ]
    for n in demo_needs:
        _needs[n["id"]] = n

seed_demo_data()


# ── Need operations ──────────────────────────────────────────

async def save_need(need: Need):
    _needs[need.id] = need.dict()

async def get_need(need_id: str) -> Optional[Need]:
    data = _needs.get(need_id)
    return Need(**data) if data else None

async def get_needs(zone: str = None, status: str = "open") -> List[Need]:
    results = list(_needs.values())
    if zone:   results = [n for n in results if n["zone"] == zone]
    if status: results = [n for n in results if n.get("status") == status]
    return [Need(**n) for n in results]

async def update_need_status(need_id: str, status: str):
    if need_id in _needs:
        _needs[need_id]["status"] = status


# ── Volunteer operations ─────────────────────────────────────

async def save_volunteer(volunteer: Volunteer):
    _volunteers[volunteer.id] = volunteer.dict()

async def get_volunteer(vol_id: str) -> Optional[Volunteer]:
    data = _volunteers.get(vol_id)
    return Volunteer(**data) if data else None

async def get_volunteers(zone: str = None, available_only: bool = True) -> List[Volunteer]:
    results = list(_volunteers.values())
    if zone:          results = [v for v in results if v["zone"] == zone]
    if available_only: results = [v for v in results if v.get("is_available", True)]
    return [Volunteer(**v) for v in results]

async def get_available_volunteers(zone: str = None) -> List[Volunteer]:
    return await get_volunteers(zone=zone, available_only=True)

async def update_volunteer_availability(vol_id: str, is_available: bool):
    if vol_id in _volunteers:
        _volunteers[vol_id]["is_available"] = is_available

async def update_volunteer_reliability(vol_id: str, score: float):
    if vol_id in _volunteers:
        _volunteers[vol_id]["reliability_score"] = score


# ── Assignment operations ────────────────────────────────────

async def create_assignment(need_id: str, volunteer_id: str):
    _assignments.append({"need_id": need_id, "volunteer_id": volunteer_id, "created_at": datetime.utcnow().isoformat()})
    if need_id in _needs:
        _needs[need_id]["volunteers_assigned"] = _needs[need_id].get("volunteers_assigned", 0) + 1
    if volunteer_id in _volunteers:
        _volunteers[volunteer_id]["is_available"] = False
