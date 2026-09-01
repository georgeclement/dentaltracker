from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base

class EPALevel(str, enum.Enum):
    NOVICE = "1 (Novice)"
    ADVANCED_BEGINNER = "2 (Advanced Beginner)"
    COMPETENT = "3 (Competent)"
    PROFICIENT = "4 (Proficient)"
    EXPERT = "5 (Expert)"

class EPACompetency(Base):
    __tablename__ = "epa_competencies"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, index=True, nullable=False) # e.g. EPA-01
    domain = Column(String, nullable=False) # e.g. Domain 2: Restorative Dentistry
    name = Column(String, nullable=False) # e.g. Direct Restorations
    coda_standard = Column(String, nullable=False) # e.g. CODA Standard 2-8
    rubric_criteria = Column(Text, nullable=False)
    target_level = Column(String, default="4 (Proficient)")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class CoachingPlan(Base):
    __tablename__ = "coaching_plans"

    id = Column(Integer, primary_key=True, index=True)
    plan_code = Column(String, unique=True, index=True, nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    instructor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    epa_code = Column(String, nullable=False)
    identified_gap = Column(Text, nullable=False)
    target_action = Column(Text, nullable=False)
    status = Column(String, default="Active") # Active, Resolved, Under Review
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    student = relationship("User", foreign_keys=[student_id])
    instructor = relationship("User", foreign_keys=[instructor_id])
