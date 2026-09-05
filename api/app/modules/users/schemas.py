from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime
from app.models.user import UserRole

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole = UserRole.STUDENT
    batch_id: Optional[int] = None
    is_active: bool = True
    two_factor_enabled: bool = True

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    batch_id: Optional[int] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None
    two_factor_enabled: Optional[bool] = None

class UserResponse(UserBase):
    id: int
    batch_name: Optional[str] = None
    batch_code: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
