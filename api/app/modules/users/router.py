from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor
from app.models.user import User, UserRole
from app.modules.users.schemas import UserResponse, UserUpdate, UserCreate
from app.modules.users.service import UserService

router = APIRouter(prefix="/users", tags=["Users Module"])

@router.get("/me", response_model=UserResponse)
def read_user_me(current_user: User = Depends(get_current_active_user)):
    """Fetch profile of currently authenticated user (Student or Instructor)."""
    return current_user

@router.put("/me", response_model=UserResponse)
def update_user_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update profile details of authenticated user."""
    if user_update.email and user_update.email != current_user.email:
        existing = UserService.get_by_email(db, user_update.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
    
    # Students cannot elevate their own role to Instructor
    if current_user.role != UserRole.INSTRUCTOR and user_update.role is not None:
        user_update.role = current_user.role

    return UserService.update(db, current_user, user_update)

@router.get("", response_model=List[UserResponse])
def list_users(
    skip: int = 0,
    limit: int = 100,
    role: Optional[UserRole] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """List users filtered by role (Instructor only access)."""
    return UserService.get_all(db, skip=skip, limit=limit, role=role)

@router.get("/{user_id}", response_model=UserResponse)
def get_user_by_id(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get user profile by ID."""
    user = UserService.get_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
