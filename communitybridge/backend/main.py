# CommunityBridge — FastAPI Backend
# Run: uvicorn main:app --reload

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import needs, volunteers, matches, auth, analytics

app = FastAPI(
    title="CommunityBridge API",
    description="AI-powered volunteer coordination for NGOs",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://communitybridge.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,       prefix="/api/auth",       tags=["Auth"])
app.include_router(needs.router,      prefix="/api/needs",      tags=["Needs"])
app.include_router(volunteers.router, prefix="/api/volunteers", tags=["Volunteers"])
app.include_router(matches.router,    prefix="/api/matches",    tags=["Matches"])
app.include_router(analytics.router,  prefix="/api/analytics",  tags=["Analytics"])

@app.get("/")
def root():
    return {"status": "CommunityBridge API running", "version": "1.0.0"}
