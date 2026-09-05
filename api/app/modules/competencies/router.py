from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor
from app.models.user import User, UserRole
from app.modules.competencies.schemas import EPAResponse, EPACreate, CoachingPlanResponse, CoachingPlanCreate
from app.modules.competencies.service import CompetencyService

router = APIRouter(prefix="/competencies", tags=["EPA Competencies Module"])

@router.get("/epas", response_model=List[EPAResponse])
def get_epa_competencies(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve EPA competency rules and CODA standards."""
    return CompetencyService.get_all_epas(db)

@router.post("/epas", response_model=EPAResponse, status_code=status.HTTP_201_CREATED)
def create_epa_competency(
    epa_in: EPACreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Create or customize EPA competency rules and rubrics (Instructor only access)."""
    return CompetencyService.create_epa(db, epa_in)

@router.put("/epas/{epa_id}", response_model=EPAResponse)
def update_epa_competency(
    epa_id: int,
    epa_in: EPACreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Update an existing EPA competency rule and rubric (Instructor only access)."""
    updated = CompetencyService.update_epa(db, epa_id, epa_in)
    if not updated:
        raise HTTPException(status_code=404, detail="EPA Competency rule not found")
    return updated

@router.get("/coaching-plans", response_model=List[CoachingPlanResponse])
def get_coaching_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve student coaching & remediation plans."""
    return CompetencyService.list_coaching_plans(db, current_user)

@router.post("/coaching-plans", response_model=CoachingPlanResponse, status_code=status.HTTP_201_CREATED)
def create_coaching_plan(
    plan_in: CoachingPlanCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Issue individualized coaching & remediation plan for a student (Instructor only access)."""
    return CompetencyService.create_coaching_plan(db, current_user.id, plan_in)
