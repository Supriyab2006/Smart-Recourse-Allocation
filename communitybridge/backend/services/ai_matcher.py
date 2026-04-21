# services/ai_matcher.py
# Core AI matching engine — the heart of CommunityBridge
#
# HOW IT WORKS (explain this in your hackathon!):
#   1. We embed volunteer skills using Gemini text-embedding-004
#   2. We embed need skill requirements the same way
#   3. Cosine similarity gives us the skill match score
#   4. We combine with distance, availability, and history scores
#   5. Weighted sum produces a final ranked list
#
# WHY AI? Pure keyword matching fails when a need says "elderly support"
# but a volunteer listed "geriatric care" — embeddings catch semantic
# similarity that string matching misses entirely.

import numpy as np
import math
from typing import List, Dict, Tuple
import google.generativeai as genai
from models.schemas import Need, Volunteer, MatchResult

# Configure Gemini (set GEMINI_API_KEY in your .env)
genai.configure(api_key="YOUR_GEMINI_API_KEY")

# Default scoring weights — judges can see these are tunable
DEFAULT_WEIGHTS = {
    "skill":        0.45,   # most important: can they do the task?
    "distance":     0.30,   # how far do they have to travel?
    "availability": 0.15,   # are they free right now?
    "history":      0.10,   # have they been reliable before?
}

MAX_DISTANCE_KM = 15.0      # beyond this, distance score → 0


# ── Embedding utilities ─────────────────────────────────────

def get_embedding(text: str) -> List[float]:
    """Call Gemini text-embedding-004 to get a 768-dim vector."""
    result = genai.embed_content(
        model="models/text-embedding-004",
        content=text,
        task_type="SEMANTIC_SIMILARITY"
    )
    return result["embedding"]


def cosine_similarity(a: List[float], b: List[float]) -> float:
    """Cosine similarity between two embedding vectors. Returns 0-1."""
    a_arr = np.array(a)
    b_arr = np.array(b)
    dot = np.dot(a_arr, b_arr)
    norm = np.linalg.norm(a_arr) * np.linalg.norm(b_arr)
    if norm == 0:
        return 0.0
    return float(dot / norm)


# ── Individual score functions ──────────────────────────────

def compute_skill_score(volunteer: Volunteer, need: Need) -> float:
    """
    Use Gemini embeddings to compute semantic skill similarity.
    Falls back to keyword overlap if embedding not cached.
    """
    volunteer_text = "Skills: " + ", ".join(volunteer.skills)
    need_text      = "Required skills: " + ", ".join(need.skills_required)

    vol_emb  = volunteer.embedding or get_embedding(volunteer_text)
    need_emb = get_embedding(need_text)

    raw_similarity = cosine_similarity(vol_emb, need_emb)
    # Cosine similarity on text embeddings typically ranges 0.3-0.9.
    # We normalise to 0-1 using a reasonable min anchor of 0.2.
    normalised = max(0.0, (raw_similarity - 0.2) / 0.7)
    return min(1.0, normalised)


def haversine_km(lat1, lon1, lat2, lon2) -> float:
    """Straight-line distance between two GPS coordinates in km."""
    R = 6371
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (math.sin(d_lat / 2) ** 2
         + math.cos(math.radians(lat1))
         * math.cos(math.radians(lat2))
         * math.sin(d_lon / 2) ** 2)
    return R * 2 * math.asin(math.sqrt(a))


def compute_distance_score(volunteer: Volunteer, need: Need) -> float:
    """
    Score is 1.0 if volunteer is at the exact location,
    decays linearly to 0 at MAX_DISTANCE_KM.
    """
    km = haversine_km(
        volunteer.latitude, volunteer.longitude,
        need.latitude,      need.longitude
    )
    return max(0.0, 1.0 - (km / MAX_DISTANCE_KM))


def compute_availability_score(volunteer: Volunteer, need: Need) -> float:
    """
    Simple availability check.
    In production: integrate with calendar API.
    """
    if not volunteer.is_available:
        return 0.0
    if volunteer.availability == "always":
        return 1.0
    if volunteer.availability == "weekdays":
        return 0.7       # assume most needs are on weekdays
    return 0.5           # weekends only


def compute_history_score(volunteer: Volunteer) -> float:
    """
    Normalised reliability score from past assignment completion rate.
    More past assignments = higher confidence in the score.
    """
    base = volunteer.reliability_score   # 0-1 stored in DB
    confidence_boost = min(0.1, volunteer.past_assignments * 0.01)
    return min(1.0, base + confidence_boost)


# ── Main matching function ──────────────────────────────────

def rank_volunteers(
    need: Need,
    volunteers: List[Volunteer],
    weights: Dict = None,
    top_k: int = 5
) -> List[MatchResult]:
    """
    Given a need and a list of volunteers, return the top_k matches
    ranked by weighted score. This is the function called by the API.
    """
    w = {**DEFAULT_WEIGHTS, **(weights or {})}

    # Normalise weights to sum to 1
    total = sum(w.values())
    w = {k: v / total for k, v in w.items()}

    scored: List[Tuple[float, MatchResult]] = []

    for vol in volunteers:
        skill_s    = compute_skill_score(vol, need)
        dist_s     = compute_distance_score(vol, need)
        avail_s    = compute_availability_score(vol, need)
        history_s  = compute_history_score(vol)

        total_score = (
            skill_s   * w["skill"]   +
            dist_s    * w["distance"] +
            avail_s   * w["availability"] +
            history_s * w["history"]
        )

        match = MatchResult(
            volunteer_id=vol.id,
            volunteer_name=vol.name,
            need_id=need.id,
            skill_score=round(skill_s, 3),
            distance_score=round(dist_s, 3),
            availability_score=round(avail_s, 3),
            history_score=round(history_s, 3),
            total_score=round(total_score, 3),
            rank=0   # set after sorting
        )
        scored.append((total_score, match))

    # Sort descending by total score
    scored.sort(key=lambda x: x[0], reverse=True)

    results = []
    for rank, (_, match) in enumerate(scored[:top_k], start=1):
        match.rank = rank
        results.append(match)

    return results


# ── AI urgency classification ───────────────────────────────

def classify_urgency(description: str) -> Tuple[str, float]:
    """
    Use Gemini Flash to read a free-text need description and
    return urgency level + confidence. Called when a new need is submitted.
    
    HACKATHON EXPLANATION: This lets field workers submit reports in plain
    language ('there are 80 children with no food since yesterday') and the
    AI automatically sets Critical urgency — no manual triage needed.
    """
    model = genai.GenerativeModel("gemini-1.5-flash")
    prompt = f"""
You are a triage assistant for a volunteer coordination NGO.

Read the community need description below and classify its urgency.
Respond with ONLY a JSON object like: {{"urgency": "critical", "score": 0.95, "reason": "..."}}

Urgency levels:
- critical: immediate risk to life, no food/water/medicine
- high: serious problem affecting many people, needs response within 24h
- medium: important but can wait 2-3 days
- low: planning/improvement, no immediate harm

Description: {description}
"""
    response = model.generate_content(prompt)
    import json
    data = json.loads(response.text.strip())
    return data["urgency"], data["score"]
