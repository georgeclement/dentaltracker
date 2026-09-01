from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from app.models.encounter import EncounterType, EncounterStatus

class EncounterBase(BaseModel):
    date: str
    site: str
    cdt_code: str
    encounter_type: EncounterType = EncounterType.LIVE_PATIENT
    duration_mins: int = 45
    asa_classification: str = "ASA I"
    student_rating: str
    reflection: Optional[str] = None
    test_id: Optional[int] = None

class EncounterCreate(EncounterBase):
    pass

class EncounterUpdate(BaseModel):
    date: Optional[str] = None
    site: Optional[str] = None
    cdt_code: Optional[str] = None
    encounter_type: Optional[EncounterType] = None
    duration_mins: Optional[int] = None
    asa_classification: Optional[str] = None
    student_rating: Optional[str] = None
    instructor_rating: Optional[str] = None
    status: Optional[EncounterStatus] = None
    reflection: Optional[str] = None
    faculty_notes: Optional[str] = None
    test_id: Optional[int] = None

class FacultyEvaluationCreate(BaseModel):
    instructor_rating: str
    coda_criteria_match: str = "Acceptable"
    faculty_notes: Optional[str] = None

class EncounterResponse(EncounterBase):
    id: int
    encounter_code: str
    student_id: int
    instructor_id: Optional[int] = None
    instructor_rating: Optional[str] = None
    test_id: Optional[int] = None
    test_title: Optional[str] = None
    status: EncounterStatus
    faculty_notes: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
