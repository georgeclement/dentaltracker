from sqlalchemy import Column, Integer, String, Table, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# Many-to-Many association table linking Tests to Batches
test_batch_association = Table(
    "test_batch_association",
    Base.metadata,
    Column("test_id", Integer, ForeignKey("tests.id", ondelete="CASCADE"), primary_key=True),
    Column("batch_id", Integer, ForeignKey("batches.id", ondelete="CASCADE"), primary_key=True)
)

class Batch(Base):
    __tablename__ = "batches"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False) # e.g. "Cohort 3-A"
    code = Column(String, unique=True, index=True, nullable=False) # e.g. "COHORT-3A"
    academic_year = Column(String, nullable=False, default="2026-2027")
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    students = relationship("User", back_populates="batch")
    tests = relationship("Test", secondary=test_batch_association, back_populates="batches")

class Test(Base):
    __tablename__ = "tests"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False) # e.g. "Class II Amalgam & Typodont Practical Exam"
    description = Column(Text, nullable=True)
    coda_standard = Column(String, nullable=True) # e.g. "CODA Standard 2-8: Restorative Care"
    due_date = Column(String, nullable=True)
    instructor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    batches = relationship("Batch", secondary=test_batch_association, back_populates="tests")
