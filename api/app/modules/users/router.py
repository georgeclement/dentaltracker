from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor
from app.models.user import User, UserRole
from app.modules.users.schemas import UserResponse, UserUpdate, UserCreate
from app.modules.users.service import UserService

router = APIRouter(prefix="/users", tags=["Users Module"])

def _enrich_user(user: User):
    if user and hasattr(user, "batch") and user.batch:
        user.batch_name = user.batch.name
        user.batch_code = user.batch.code
    else:
        user.batch_name = None
        user.batch_code = None
    return user

@router.get("/me", response_model=UserResponse)
def read_user_me(current_user: User = Depends(get_current_active_user)):
    """Fetch profile of currently authenticated user (Student or Instructor)."""
    return _enrich_user(current_user)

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

    res = UserService.update(db, current_user, user_update)
    return _enrich_user(res)

@router.get("", response_model=List[UserResponse])
def list_users(
    skip: int = 0,
    limit: int = 100,
    role: Optional[UserRole] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """List users filtered by role (Instructor only access)."""
    users = UserService.get_all(db, skip=skip, limit=limit, role=role)
    for u in users:
        _enrich_user(u)
    return users

@router.post("/students", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_student(
    user_in: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Create a new student account with password and batch assignment (Instructor only)."""
    existing = UserService.get_by_email(db, user_in.email)
    if existing:
        raise HTTPException(status_code=400, detail="A user with this email already exists")
    
    user_in.role = UserRole.STUDENT
    student = UserService.create(db, user_in)
    return _enrich_user(student)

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
    return _enrich_user(user)

@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_in: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Update student profile, password, or batch assignment (Instructor only)."""
    user = UserService.get_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user_in.email and user_in.email != user.email:
        existing = UserService.get_by_email(db, user_in.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")

    updated = UserService.update(db, user, user_in)
    return _enrich_user(updated)

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Delete a user account (Instructor only)."""
    user = UserService.get_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    UserService.delete(db, user)
    return None
