from pydantic import BaseModel, EmailStr
from typing import Optional
from app.models.user import UserRole

class RegisterRequest(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: UserRole = UserRole.STUDENT

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TwoFactorVerifyRequest(BaseModel):
    email: EmailStr
    code: str  # 6-digit 2FA verification code

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    email: str
    full_name: Optional[str] = None
    role: UserRole
    requires_2fa: bool = False
