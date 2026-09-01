from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base

class EncounterType(str, enum.Enum):
    LIVE_PATIENT = "Live Patient"
    TYPODONT = "Typodont (Sim Lab)"
    PRECEPTORSHIP = "Preceptorship Site"

class EncounterStatus(str, enum.Enum):
    PENDING_CALIBRATION = "Pending Calibration"
    APPROVED = "Approved"
    NEEDS_REVISED = "Needs Revision"

class Encounter(Base):
    __tablename__ = "encounters"

    id = Column(Integer, primary_key=True, index=True)
    encounter_code = Column(String, unique=True, index=True, nullable=False) # e.g. ENC-1082
    date = Column(String, nullable=False)
    site = Column(String, nullable=False) # e.g. Swinomish Dental Clinic, SVC Sim Lab
    cdt_code = Column(String, nullable=False) # e.g. D2140 - Amalgam 1 Surface
    encounter_type = Column(Enum(EncounterType, native_enum=False), default=EncounterType.LIVE_PATIENT)
    duration_mins = Column(Integer, default=45)
    asa_classification = Column(String, default="ASA I")
    
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    student_rating = Column(String, nullable=False) # e.g. 4 (Proficient)
    
    instructor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    instructor_rating = Column(String, nullable=True) # e.g. 4 (Proficient)

    test_id = Column(Integer, ForeignKey("tests.id"), nullable=True)
    
    status = Column(Enum(EncounterStatus, native_enum=False), default=EncounterStatus.PENDING_CALIBRATION)
    reflection = Column(Text, nullable=True)
    faculty_notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    student = relationship("User", foreign_keys=[student_id])
    instructor = relationship("User", foreign_keys=[instructor_id])
    test = relationship("Test")

