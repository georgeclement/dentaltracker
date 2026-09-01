from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor, require_student
from app.models.user import User, UserRole
from app.models.encounter import EncounterStatus
from app.modules.encounters.schemas import EncounterCreate, EncounterResponse, EncounterUpdate, FacultyEvaluationCreate
from app.modules.encounters.service import EncounterService

router = APIRouter(prefix="/encounters", tags=["Encounters & Sim Lab Module"])

def _enrich_encounter(enc):
    if enc and hasattr(enc, "test") and enc.test:
        enc.test_title = enc.test.title
    else:
        enc.test_title = None
    return enc

@router.get("", response_model=List[EncounterResponse])
def get_encounters(
    skip: int = 0,
    limit: int = 100,
    status: Optional[EncounterStatus] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve clinical encounter ledger (Students view their own; Instructors view all)."""
    encs = EncounterService.list_encounters(db, current_user, skip=skip, limit=limit, status=status)
    for enc in encs:
        _enrich_encounter(enc)
    return encs

@router.post("", response_model=EncounterResponse, status_code=status.HTTP_201_CREATED)
def create_encounter(
    enc_in: EncounterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_student)
):
    """Log a new clinical encounter or preclinical simulation lab entry (Student Only)."""
    enc = EncounterService.create(db, current_user.id, enc_in)
    return _enrich_encounter(enc)

@router.get("/{encounter_id}", response_model=EncounterResponse)
def get_encounter_by_id(
    encounter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get encounter details by ID."""
    enc = EncounterService.get_by_id(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=404, detail="Encounter not found")
    if current_user.role == UserRole.STUDENT and enc.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="You are not authorized to view this encounter")
    return _enrich_encounter(enc)

@router.post("/{encounter_id}/evaluate", response_model=EncounterResponse)
def evaluate_encounter(
    encounter_id: int,
    eval_in: FacultyEvaluationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Submit official faculty evaluation, Dreyfus score, and CODA criteria rating (Instructor only)."""
    enc = EncounterService.get_by_id(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=404, detail="Encounter not found")
    return EncounterService.evaluate(db, enc, current_user.id, eval_in)

@router.put("/{encounter_id}", response_model=EncounterResponse)
def update_encounter(
    encounter_id: int,
    enc_in: EncounterUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update encounter entry."""
    enc = EncounterService.get_by_id(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=404, detail="Encounter not found")
    if current_user.role == UserRole.STUDENT and enc.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="You are not authorized to modify this encounter")
    return EncounterService.update(db, enc, enc_in)

@router.delete("/{encounter_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_encounter(
    encounter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Delete an encounter (Instructor only)."""
    enc = EncounterService.get_by_id(db, encounter_id)
    if not enc:
        raise HTTPException(status_code=404, detail="Encounter not found")
    EncounterService.delete(db, enc)
    return None
