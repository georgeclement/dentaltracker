from typing import List, Optional, Any
from pydantic import BaseModel

class StudentDashboardResponse(BaseModel):
    user_role: str = "student"
    student_name: str
    student_id: int
    total_encounters: int
    total_hours: float
    pending_reviews: int
    approved_encounters: int
    cleared_epas: str
    epa_completion_pct: float
    personal_kappa_score: float
    reliability_status: str
    recent_encounters: List[Any] = []

class InstructorDashboardResponse(BaseModel):
    user_role: str = "instructor"
    instructor_name: str
    instructor_id: int
    total_cohort_encounters: int
    total_cohort_hours: float
    pending_reviews_awaiting_evaluation: int
    total_approved_encounters: int
    cleared_epas: str
    epa_completion_pct: float
    cohort_kappa_score: float
    reliability_status: str
    pending_evaluations_queue: List[Any] = []
