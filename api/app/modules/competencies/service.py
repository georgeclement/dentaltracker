from typing import List, Optional
from sqlalchemy.orm import Session
import random
from app.models.competency import EPACompetency, CoachingPlan
from app.models.user import User, UserRole
from app.modules.competencies.schemas import EPACreate, CoachingPlanCreate

class CompetencyService:
    @staticmethod
    def get_all_epas(db: Session) -> List[EPACompetency]:
        return db.query(EPACompetency).all()

    @staticmethod
    def create_epa(db: Session, epa_in: EPACreate) -> EPACompetency:
        new_epa = EPACompetency(
            code=epa_in.code,
            domain=epa_in.domain,
            name=epa_in.name,
            coda_standard=epa_in.coda_standard,
            rubric_criteria=epa_in.rubric_criteria,
            target_level=epa_in.target_level
        )
        db.add(new_epa)
        db.commit()
        db.refresh(new_epa)
        return new_epa

    @staticmethod
    def create_coaching_plan(db: Session, instructor_id: int, plan_in: CoachingPlanCreate) -> CoachingPlan:
        plan_code = f"CP-{random.randint(100, 999)}"
        new_plan = CoachingPlan(
            plan_code=plan_code,
            student_id=plan_in.student_id,
            instructor_id=instructor_id,
            epa_code=plan_in.epa_code,
            identified_gap=plan_in.identified_gap,
            target_action=plan_in.target_action,
            status="Active"
        )
        db.add(new_plan)
        db.commit()
        db.refresh(new_plan)
        return new_plan

    @staticmethod
    def list_coaching_plans(db: Session, user: User) -> List[CoachingPlan]:
        query = db.query(CoachingPlan)
        if user.role == UserRole.STUDENT:
            query = query.filter(CoachingPlan.student_id == user.id)
        return query.all()
