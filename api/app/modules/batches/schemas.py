from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class StudentSummary(BaseModel):
    id: int
    full_name: Optional[str] = None
    email: str

    class Config:
        from_attributes = True

class BatchBase(BaseModel):
    name: str
    code: str
    academic_year: str = "2026-2027"
    description: Optional[str] = None

class BatchCreate(BatchBase):
    student_ids: Optional[List[int]] = []

class BatchResponse(BatchBase):
    id: int
    student_count: int = 0
    students: List[StudentSummary] = []
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class TestBase(BaseModel):
    title: str
    description: Optional[str] = None
    coda_standard: Optional[str] = None
    due_date: Optional[str] = None

class TestCreate(TestBase):
    batch_ids: List[int] # Applicable to 1 or more batches

class BatchSummary(BaseModel):
    id: int
    name: str
    code: str

    class Config:
        from_attributes = True

class TestResponse(TestBase):
    id: int
    instructor_id: int
    batches: List[BatchSummary] = []
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
