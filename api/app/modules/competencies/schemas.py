from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class EPABase(BaseModel):
    code: str
    domain: str
    name: str
    coda_standard: str
    rubric_criteria: str
    target_level: str = "4 (Proficient)"

class EPACreate(EPABase):
    pass

class EPAResponse(EPABase):
    id: int
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class CoachingPlanCreate(BaseModel):
    student_id: int
    epa_code: str
    identified_gap: str
    target_action: str

class CoachingPlanResponse(BaseModel):
    id: int
    plan_code: str
    student_id: int
    instructor_id: int
    epa_code: str
    identified_gap: str
    target_action: str
    status: str
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
