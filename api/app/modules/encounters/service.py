from typing import List, Optional
from sqlalchemy.orm import Session
import random
from app.models.encounter import Encounter, EncounterStatus
from app.models.user import User, UserRole
from app.modules.encounters.schemas import EncounterCreate, EncounterUpdate, FacultyEvaluationCreate

class EncounterService:
    @staticmethod
    def get_by_id(db: Session, encounter_id: int) -> Optional[Encounter]:
        return db.query(Encounter).filter(Encounter.id == encounter_id).first()

    @staticmethod
    def get_by_code(db: Session, code: str) -> Optional[Encounter]:
        return db.query(Encounter).filter(Encounter.encounter_code == code).first()

    @staticmethod
    def list_encounters(
        db: Session,
        user: User,
        skip: int = 0,
        limit: int = 100,
        status: Optional[EncounterStatus] = None
    ) -> List[Encounter]:
        query = db.query(Encounter)
        # Students can only view their own encounters
        if user.role == UserRole.STUDENT:
            query = query.filter(Encounter.student_id == user.id)
        
        if status:
            query = query.filter(Encounter.status == status)
            
        return query.order_by(Encounter.created_at.desc()).offset(skip).limit(limit).all()

    @staticmethod
    def create(db: Session, student_id: int, enc_in: EncounterCreate) -> Encounter:
        code = f"ENC-{random.randint(1000, 9999)}"
        new_enc = Encounter(
            encounter_code=code,
            date=enc_in.date,
            site=enc_in.site,
            cdt_code=enc_in.cdt_code,
            encounter_type=enc_in.encounter_type,
            duration_mins=enc_in.duration_mins,
            asa_classification=enc_in.asa_classification,
            student_id=student_id,
            student_rating=enc_in.student_rating,
            instructor_rating="Pending Review",
            status=EncounterStatus.PENDING_CALIBRATION,
            reflection=enc_in.reflection,
            test_id=enc_in.test_id
        )
        db.add(new_enc)
        db.commit()
        db.refresh(new_enc)
        return new_enc

    @staticmethod
    def evaluate(db: Session, encounter: Encounter, instructor_id: int, eval_in: FacultyEvaluationCreate) -> Encounter:
        encounter.instructor_id = instructor_id
        encounter.instructor_rating = eval_in.instructor_rating
        encounter.faculty_notes = eval_in.faculty_notes
        encounter.status = EncounterStatus.APPROVED
        db.commit()
        db.refresh(encounter)
        return encounter

    @staticmethod
    def update(db: Session, encounter: Encounter, enc_in: EncounterUpdate) -> Encounter:
        for field, value in enc_in.model_dump(exclude_unset=True).items():
            setattr(encounter, field, value)
        db.commit()
        db.refresh(encounter)
        return encounter

    @staticmethod
    def delete(db: Session, encounter: Encounter) -> bool:
        db.delete(encounter)
        db.commit()
        return True
