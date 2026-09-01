from typing import List
from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.dependencies import get_current_active_user, require_instructor
from app.models.user import User
from app.modules.reports.schemas import ReportSummary, CODAReportExportResponse
from app.modules.reports.service import ReportService

router = APIRouter(prefix="/reports", tags=["CODA Compliance & Reports Module"])

@router.get("", response_model=List[ReportSummary])
def list_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List available CODA accreditation audit report templates."""
    return ReportService.list_available_reports(db)

@router.get("/export-csv", response_model=CODAReportExportResponse)
def export_coda_csv(
    report_title: str = "CODA Standard 2-8 Accreditation Audit",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Generate and return CSV export data for CODA compliance audit."""
    return ReportService.generate_csv_export(db, report_title)

@router.get("/download-csv")
def download_coda_csv(
    report_title: str = "CODA Standard 2-8 Accreditation Audit",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Directly download CSV file attachment for CODA compliance."""
    res = ReportService.generate_csv_export(db, report_title)
    filename = f"{report_title.lower().replace(' ', '_')}.csv"
    return Response(
        content=res.csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
