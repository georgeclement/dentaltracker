from typing import List
from sqlalchemy.orm import Session
from datetime import datetime
from app.models.encounter import Encounter
from app.modules.reports.schemas import ReportSummary, CODAReportExportResponse

class ReportService:
    @staticmethod
    def list_available_reports(db: Session) -> List[ReportSummary]:
        count = db.query(Encounter).count()
        return [
            ReportSummary(
                title="CODA Standard 2-8 Accreditation Audit",
                description="Comprehensive audit of clinical encounters, procedural distribution, and student ratings.",
                standard="CODA Standard 2-8",
                total_records=count,
                export_format="CSV"
            ),
            ReportSummary(
                title="Preclinical Simulation Laboratory Log",
                description="Summary of typodont simulations, hours logged, and rubber dam isolation assessments.",
                standard="CODA Standard 2-10",
                total_records=count,
                export_format="CSV"
            ),
            ReportSummary(
                title="Inter-rater Reliability & Faculty Calibration Log",
                description="Statistical summary of Cohen's Kappa (κ) coefficients calculated across rotation sites.",
                standard="CODA Standard 2-24",
                total_records=count,
                export_format="CSV"
            )
        ]

    @staticmethod
    def generate_csv_export(db: Session, report_title: str) -> CODAReportExportResponse:
        encounters = db.query(Encounter).all()
        header = "Encounter_ID,Date,Site,CDT_Code,Type,Duration,Student_Rating,Faculty_Rating,Status\n"
        
        rows = []
        for e in encounters:
            rows.append(f"{e.encounter_code},{e.date},{e.site},{e.cdt_code},{e.encounter_type.value if hasattr(e.encounter_type, 'value') else e.encounter_type},{e.duration_mins} mins,{e.student_rating},{e.instructor_rating or 'N/A'},{e.status.value if hasattr(e.status, 'value') else e.status}")

        csv_text = header + "\n".join(rows)

        return CODAReportExportResponse(
            report_title=report_title,
            generated_at=datetime.utcnow().isoformat(),
            csv_data=csv_text
        )
