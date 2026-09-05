from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.modules.users.schemas import UserCreate, UserUpdate
from app.core.security import get_password_hash

class UserService:
    @staticmethod
    def get_by_id(db: Session, user_id: int) -> Optional[User]:
        return db.query(User).filter(User.id == user_id).first()

    @staticmethod
    def get_by_email(db: Session, email: str) -> Optional[User]:
        return db.query(User).filter(User.email == email).first()

    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100, role: Optional[UserRole] = None) -> List[User]:
        query = db.query(User)
        if role:
            query = query.filter(User.role == role)
        return query.offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, user_in: UserCreate) -> User:
        hashed_pass = get_password_hash(user_in.password)
        db_user = User(
            email=user_in.email,
            full_name=user_in.full_name,
            role=user_in.role,
            batch_id=user_in.batch_id,
            hashed_password=hashed_pass,
            is_active=user_in.is_active,
            two_factor_enabled=user_in.two_factor_enabled
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user

    @staticmethod
    def update(db: Session, user: User, user_in: UserUpdate) -> User:
        if user_in.email is not None:
            user.email = user_in.email
        if user_in.full_name is not None:
            user.full_name = user_in.full_name
        if user_in.role is not None:
            user.role = user_in.role
        if user_in.batch_id is not None:
            user.batch_id = user_in.batch_id
        if user_in.password is not None and user_in.password.strip():
            user.hashed_password = get_password_hash(user_in.password)
        if user_in.is_active is not None:
            user.is_active = user_in.is_active
        if user_in.two_factor_enabled is not None:
            user.two_factor_enabled = user_in.two_factor_enabled
            
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def delete(db: Session, user: User) -> bool:
        db.delete(user)
        db.commit()
        return True

    @staticmethod
    def get_dashboard_stats(db: Session, user: User) -> dict:
        from app.models.encounter import Encounter, EncounterStatus
        from app.models.competency import EPACompetency
        from app.modules.calibration.service import CalibrationService

        query = db.query(Encounter)
        if user.role == UserRole.STUDENT:
            query = query.filter(Encounter.student_id == user.id)

        encounters = query.all()
        total_encounters = len(encounters)
        total_minutes = sum(e.duration_mins or 0 for e in encounters)
        total_hours = round(total_minutes / 60.0, 1)

        pending_reviews = sum(1 for e in encounters if e.status == EncounterStatus.PENDING_CALIBRATION)
        approved_encounters = sum(1 for e in encounters if e.status == EncounterStatus.APPROVED)

        total_epas = db.query(EPACompetency).count()
        completion_pct = round((approved_encounters / total_epas * 100), 1) if total_epas > 0 else 0.0
        kappa_summary = CalibrationService.calculate_cohens_kappa(db)

        return {
            "total_encounters": total_encounters,
            "total_hours": total_hours,
            "pending_reviews": pending_reviews,
            "approved_encounters": approved_encounters,
            "cleared_epas": f"{approved_encounters} / {total_epas}",
            "epa_completion_pct": completion_pct,
            "kappa_score": kappa_summary.cohens_kappa,
            "reliability_status": kappa_summary.agreement_level
        }
