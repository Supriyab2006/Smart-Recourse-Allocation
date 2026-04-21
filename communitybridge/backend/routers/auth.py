# routers/auth.py — simple JWT auth
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from core.security import hash_password, verify_password, create_access_token

router = APIRouter()

# Simple in-memory user store for demo
_users = {
    "admin@demo.com": {"password": hash_password("demo1234"), "role": "coordinator"}
}

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str

@router.post("/login")
async def login(req: LoginRequest):
    user = _users.get(req.email)
    if not user or not verify_password(req.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": req.email, "role": user["role"]})
    return {"access_token": token, "token_type": "bearer"}

@router.post("/register")
async def register(req: RegisterRequest):
    if req.email in _users:
        raise HTTPException(status_code=400, detail="Email already registered")
    _users[req.email] = {"password": hash_password(req.password), "role": "coordinator"}
    token = create_access_token({"sub": req.email})
    return {"access_token": token, "token_type": "bearer"}
