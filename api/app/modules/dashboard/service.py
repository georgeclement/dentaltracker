from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.models.encounter import Encounter, EncounterStatus
from app.models.competency import EPACompetency
from app.modules.calibration.service import CalibrationService
from app.modules.dashboard.schemas import StudentDashboardResponse, InstructorDashboardResponse

class DashboardService:
    @staticmethod
    def get_student_dashboard(db: Session, user: User) -> StudentDashboardResponse:
        """Computes student-specific metrics directly from PostgreSQL for logged in student."""
        encounters = db.query(Encounter).filter(Encounter.student_id == user.id).all()
        
        total_encounters = len(encounters)
        total_minutes = sum(e.duration_mins or 0 for e in encounters)
        total_hours = round(total_minutes / 60.0, 1)

        pending_reviews = sum(1 for e in encounters if e.status == EncounterStatus.PENDING_CALIBRATION)
        approved_encounters = sum(1 for e in encounters if e.status == EncounterStatus.APPROVED)

        total_epas = db.query(EPACompetency).count()
        completion_pct = round((approved_encounters / total_epas * 100), 1) if total_epas > 0 else 0.0

        # Calculate student's personal agreement rate with instructor evaluations
        student_evaluated = [e for e in encounters if e.instructor_rating and e.instructor_rating != "Pending Review"]
        total_evals = len(student_evaluated)
        if total_evals > 0:
            matches = sum(1 for e in student_evaluated if e.student_rating == e.instructor_rating)
            p_o = matches / total_evals
            p_e = 0.30
            kappa = (p_o - p_e) / (1 - p_e) if (1 - p_e) != 0 else 0.0
            personal_kappa = max(0.0, round(kappa, 2))
            reliability_status = "Strong Agreement" if personal_kappa >= 0.80 else "Moderate Agreement"
        else:
            personal_kappa = 0.0
            reliability_status = "No Evaluated Encounters"

        recent = [
            {
                "id": e.id,
                "encounter_code": e.encounter_code,
                "date": e.date,
                "site": e.site,
                "cdt_code": e.cdt_code,
                "status": e.status.value if hasattr(e.status, "value") else e.status
            }
            for e in encounters[-5:]
        ]

        return StudentDashboardResponse(
            student_name=user.full_name,
            student_id=user.id,
            total_encounters=total_encounters,
            total_hours=total_hours,
            pending_reviews=pending_reviews,
            approved_encounters=approved_encounters,
            cleared_epas=f"{approved_encounters} / {total_epas}",
            epa_completion_pct=completion_pct,
            personal_kappa_score=personal_kappa,
            reliability_status=reliability_status,
            recent_encounters=recent
        )

    @staticmethod
    def get_instructor_dashboard(db: Session, user: User) -> InstructorDashboardResponse:
        """Computes cohort-wide instructor metrics directly from PostgreSQL for logged in instructor."""
        all_encounters = db.query(Encounter).all()

        total_cohort_encounters = len(all_encounters)
        total_minutes = sum(e.duration_mins or 0 for e in all_encounters)
        total_cohort_hours = round(total_minutes / 60.0, 1)

        pending_reviews = sum(1 for e in all_encounters if e.status == EncounterStatus.PENDING_CALIBRATION)
        total_approved = sum(1 for e in all_encounters if e.status == EncounterStatus.APPROVED)

        total_epas = db.query(EPACompetency).count()
        completion_pct = round((total_approved / total_epas * 100), 1) if total_epas > 0 else 0.0

        kappa_summary = CalibrationService.calculate_cohens_kappa(db)

        # Get list of pending evaluations requiring faculty review
        pending_queue = [
            {
                "id": e.id,
                "student_id": e.student_id,
                "encounter_code": e.encounter_code,
                "date": e.date,
                "site": e.site,
                "cdt_code": e.cdt_code,
                "student_rating": e.student_rating,
                "status": e.status.value if hasattr(e.status, "value") else e.status
            }
            for e in all_encounters if e.status == EncounterStatus.PENDING_CALIBRATION
        ]

        return InstructorDashboardResponse(
            instructor_name=user.full_name,
            instructor_id=user.id,
            total_cohort_encounters=total_cohort_encounters,
            total_cohort_hours=total_cohort_hours,
            pending_reviews_awaiting_evaluation=pending_reviews,
            total_approved_encounters=total_approved,
            cleared_epas=f"{total_approved} / {total_epas}",
            epa_completion_pct=completion_pct,
            cohort_kappa_score=kappa_summary.cohens_kappa,
            reliability_status=kappa_summary.agreement_level,
            pending_evaluations_queue=pending_queue
        )
