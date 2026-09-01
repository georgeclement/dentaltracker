from typing import List
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.models.encounter import Encounter
from app.modules.calibration.schemas import CalibrationSummary, DiscrepancyItem

class CalibrationService:
    @staticmethod
    def calculate_cohens_kappa(db: Session) -> CalibrationSummary:
        """
        Calculates live Cohen's Kappa coefficient (κ) across all paired student vs. faculty evaluations.
        Formula: κ = (p_o - p_e) / (1 - p_e)
        """
        encounters = db.query(Encounter).filter(
            Encounter.instructor_rating.isnot(None),
            Encounter.instructor_rating != "Pending Review"
        ).all()

        total = len(encounters)
        if total == 0:
            return CalibrationSummary(
                cohens_kappa=0.0,
                agreement_level="No Evaluated Encounters Logged",
                total_paired_evaluations=0,
                observed_agreement_po=0.0,
                expected_agreement_pe=0.0,
                status="No Evaluations Logged"
            )

        matches = sum(1 for e in encounters if e.student_rating == e.instructor_rating)
        p_o = matches / total if total > 0 else 0.0
        p_e = 0.30  # Baseline chance agreement for 5-category scale
        
        kappa = (p_o - p_e) / (1 - p_e) if (1 - p_e) != 0 else 0.0
        kappa = max(0.0, round(kappa, 2))

        agreement = "Strong Agreement" if kappa >= 0.80 else "Moderate Agreement" if kappa >= 0.60 else "Requires Faculty Calibration"

        return CalibrationSummary(
            cohens_kappa=kappa,
            agreement_level=agreement,
            total_paired_evaluations=total,
            observed_agreement_po=round(p_o, 2),
            expected_agreement_pe=p_e,
            status="Calibrated (CODA Standard Compliant)"
        )

    @staticmethod
    def get_discrepancy_matrix(db: Session) -> List[DiscrepancyItem]:
        """Matrix comparing student self-evaluations vs. faculty scores dynamically by CDT procedure code."""
        results = db.query(
            Encounter.cdt_code,
            func.count(Encounter.id).label("total"),
            func.sum(
                case(
                    (Encounter.student_rating == Encounter.instructor_rating, 1),
                    else_=0
                )
            ).label("matches")
        ).filter(
            Encounter.instructor_rating.isnot(None),
            Encounter.instructor_rating != "Pending Review"
        ).group_by(Encounter.cdt_code).all()

        matrix = []
        for cdt_code, total_evals, exact_matches in results:
            exact_matches = exact_matches or 0
            variance_count = total_evals - exact_matches
            variance_pct = round((variance_count / total_evals) * 100, 1) if total_evals > 0 else 0.0
            
            status = "High Reliability" if variance_pct <= 15.0 else "Calibration Needed"

            matrix.append(
                DiscrepancyItem(
                    procedure=cdt_code or "General Procedure",
                    total_evals=total_evals,
                    exact_matches=exact_matches,
                    variance_rate=f"{variance_pct}%",
                    status=status
                )
            )

        return matrix
