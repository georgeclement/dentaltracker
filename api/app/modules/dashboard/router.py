from typing import Union
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor, require_student
from app.models.user import User, UserRole
from app.modules.dashboard.schemas import StudentDashboardResponse, InstructorDashboardResponse
from app.modules.dashboard.service import DashboardService

router = APIRouter(prefix="/dashboard", tags=["Dashboard Module"])

@router.get("/student", response_model=StudentDashboardResponse)
def get_student_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student)
):
    """Retrieve student dashboard metrics and recent encounters for authenticated student."""
    return DashboardService.get_student_dashboard(db, current_user)

@router.get("/instructor", response_model=InstructorDashboardResponse)
def get_instructor_dashboard_endpoint(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Retrieve cohort-wide instructor dashboard metrics and evaluation queue (Instructor only)."""
    return DashboardService.get_instructor_dashboard(db, current_user)

@router.get("/me", response_model=Union[StudentDashboardResponse, InstructorDashboardResponse])
def get_my_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Auto-detect role of current user and return appropriate Student or Instructor dashboard data."""
    if current_user.role == UserRole.INSTRUCTOR:
        return DashboardService.get_instructor_dashboard(db, current_user)
    return DashboardService.get_student_dashboard(db, current_user)
