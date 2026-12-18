from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database.db import get_db
from database.models import Admin
from services.auth_service import (
    create_access_token,
    get_current_admin,
    revoke_token,
    security_scheme,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=1, max_length=255)


class AdminInfo(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    role: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin: AdminInfo


@router.post("/login", response_model=LoginResponse)
def login_admin(payload: LoginRequest, db: Session = Depends(get_db)):
    identifier = payload.email.strip().lower()
    admin = (
        db.query(Admin)
        .filter((Admin.email == identifier) | (Admin.username == identifier))
        .first()
    )
    if not admin or not verify_password(payload.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid work email or password.",
        )

    token = create_access_token(admin)
    return LoginResponse(
        access_token=token,
        admin=AdminInfo(
            id=admin.id,
            username=admin.username,
            email=admin.email,
            full_name=admin.full_name,
            role=admin.role,
        ),
    )


@router.post("/logout")
def logout_admin(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    _admin: Admin = Depends(get_current_admin),
):
    if credentials and credentials.credentials:
        revoke_token(credentials.credentials)
    return {"status": "success", "message": "Logged out successfully."}


@router.get("/me", response_model=AdminInfo)
def get_me(current_admin: Admin = Depends(get_current_admin)):
    return AdminInfo(
        id=current_admin.id,
        username=current_admin.username,
        email=current_admin.email,
        full_name=current_admin.full_name,
        role=current_admin.role,
    )
