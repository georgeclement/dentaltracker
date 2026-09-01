from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor
from app.models.user import User
from app.modules.batches.schemas import BatchCreate, BatchResponse, TestCreate, TestResponse
from app.modules.batches.service import BatchService

router = APIRouter(prefix="/batches", tags=["Batches & Assessments Module"])

@router.get("", response_model=List[BatchResponse])
def get_batches(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve all student batches with student lists."""
    return BatchService.list_batches(db)

@router.post("", response_model=BatchResponse, status_code=status.HTTP_201_CREATED)
def create_batch(
    batch_in: BatchCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Create a new student batch (Instructor Only)."""
    return BatchService.create_batch(db, batch_in)

@router.get("/tests", response_model=List[TestResponse])
def get_tests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve practical tests (Students view tests assigned to their batch; Instructors view all)."""
    return BatchService.list_tests(db, current_user)

@router.post("/tests", response_model=TestResponse, status_code=status.HTTP_201_CREATED)
def create_test(
    test_in: TestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_instructor)
):
    """Create a new practical test applicable to 1 or more batches (Instructor Only)."""
    if not test_in.batch_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A test must be assigned to at least one batch."
        )
    return BatchService.create_test(db, current_user.id, test_in)
