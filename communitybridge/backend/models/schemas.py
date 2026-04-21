# models/schemas.py — Pydantic models for all entities

from pydantic import BaseModel, Field
from typing import List, Optional
from enum import Enum
from datetime import datetime


class UrgencyLevel(str, Enum):
    critical = "critical"
    high = "high"
    medium = "medium"
    low = "low"


class NeedCategory(str, Enum):
    food = "food"
    medical = "medical"
    education = "education"
    elder_care = "elder_care"
    sanitation = "sanitation"
    shelter = "shelter"


# ── Community Need ──────────────────────────────────────────

class NeedCreate(BaseModel):
    title: str
    description: str
    category: NeedCategory
    zone: str                          # e.g. "Koramangala"
    latitude: float
    longitude: float
    urgency: UrgencyLevel
    people_affected: int
    reporter_name: Optional[str] = None
    skills_required: List[str] = []    # e.g. ["food handling", "logistics"]


class Need(NeedCreate):
    id: str
    created_at: datetime
    volunteers_assigned: int = 0
    volunteers_needed: int = 5
    status: str = "open"               # open | in_progress | resolved
    ai_urgency_score: float = 0.0      # AI-computed 0-1 score


# ── Volunteer ────────────────────────────────────────────────

class VolunteerCreate(BaseModel):
    name: str
    email: str
    phone: str
    zone: str
    latitude: float
    longitude: float
    skills: List[str]                  # e.g. ["first aid", "elder care"]
    availability: str                  # "always" | "weekdays" | "weekends"
    past_assignments: int = 0


class Volunteer(VolunteerCreate):
    id: str
    is_available: bool = True
    reliability_score: float = 0.8     # 0-1 from past history
    embedding: Optional[List[float]] = None  # Gemini text embedding of skills


# ── Match ────────────────────────────────────────────────────

class MatchResult(BaseModel):
    volunteer_id: str
    volunteer_name: str
    need_id: str
    skill_score: float
    distance_score: float
    availability_score: float
    history_score: float
    total_score: float
    rank: int


class MatchRequest(BaseModel):
    need_id: str
    top_k: int = 5
    weights: Optional[dict] = None     # override default weights


# ── Analytics ───────────────────────────────────────────────

class ZoneSummary(BaseModel):
    zone: str
    open_needs: int
    critical_needs: int
    available_volunteers: int
    coverage_score: float              # 0-1
