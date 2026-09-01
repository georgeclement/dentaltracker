from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.models.user import User
from app.modules.calibration.schemas import CalibrationSummary, DiscrepancyItem
from app.modules.calibration.service import CalibrationService

router = APIRouter(prefix="/calibration", tags=["Inter-rater Reliability & Calibration Module"])

@router.get("/kappa", response_model=CalibrationSummary)
def get_cohens_kappa_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve statistical inter-rater agreement (Cohen's Kappa κ coefficient)."""
    return CalibrationService.calculate_cohens_kappa(db)

@router.get("/discrepancies", response_model=List[DiscrepancyItem])
def get_discrepancy_matrix(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Retrieve procedure discrepancy matrix comparing student self-evaluations vs. faculty scores."""
    return CalibrationService.get_discrepancy_matrix(db)
