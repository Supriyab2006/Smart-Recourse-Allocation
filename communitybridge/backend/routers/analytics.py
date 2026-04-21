# routers/analytics.py
from fastapi import APIRouter
import database

router = APIRouter()

@router.get("/zones")
async def zone_summary():
    needs = await database.get_needs(status="open")
    volunteers = await database.get_volunteers(available_only=False)

    zones = {}
    for n in needs:
        z = n.zone
        if z not in zones:
            zones[z] = {"zone": z, "open_needs": 0, "critical_needs": 0, "available_volunteers": 0}
        zones[z]["open_needs"] += 1
        if n.urgency == "critical":
            zones[z]["critical_needs"] += 1

    for v in volunteers:
        z = v.zone
        if z not in zones:
            zones[z] = {"zone": z, "open_needs": 0, "critical_needs": 0, "available_volunteers": 0}
        if v.is_available:
            zones[z]["available_volunteers"] += 1

    for z in zones.values():
        needed = z["open_needs"] * 3
        avail  = z["available_volunteers"]
        z["coverage_score"] = round(min(1.0, avail / needed) if needed > 0 else 1.0, 2)

    return list(zones.values())

@router.get("/summary")
async def summary():
    needs = await database.get_needs(status="open")
    volunteers = await database.get_volunteers(available_only=True)
    return {
        "active_needs": len(needs),
        "critical_needs": sum(1 for n in needs if n.urgency == "critical"),
        "available_volunteers": len(volunteers),
    }
