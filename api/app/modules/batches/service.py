from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.batch import Batch, Test
from app.models.user import User, UserRole
from app.core.security import get_password_hash
from app.modules.batches.schemas import BatchCreate, TestCreate, BatchResponse, TestResponse, StudentSummary, BatchSummary

class BatchService:
    @staticmethod
    def seed_default_batches(db: Session):
        """Auto-seed 2 initial batches: Batch 1 (3 students) and Batch 2 (2 students)."""
        b1 = db.query(Batch).filter(Batch.code == "COHORT-3A").first()
        if not b1:
            b1 = Batch(
                name="Dental Therapy Cohort 3-A",
                code="COHORT-3A",
                academic_year="2026-2027",
                description="Direct Restorative & Amalgam Prep Specialty Group"
            )
            db.add(b1)
            db.commit()
            db.refresh(b1)

        b2 = db.query(Batch).filter(Batch.code == "COHORT-3B").first()
        if not b2:
            b2 = Batch(
                name="Dental Therapy Cohort 3-B",
                code="COHORT-3B",
                academic_year="2026-2027",
                description="Pediatric & Prevention Specialty Group"
            )
            db.add(b2)
            db.commit()
            db.refresh(b2)

        # Seed 3 Students for Batch 1 (Cohort 3-A)
        batch1_students = [
          ("student1@skagit.edu", "Alice Walker (Cohort 3-A)"),
          ("student2@skagit.edu", "Bob Martinez (Cohort 3-A)"),
          ("student3@skagit.edu", "Charlie Chen (Cohort 3-A)"),
        ]
        for email, name in batch1_students:
            u = db.query(User).filter(User.email == email).first()
            if not u:
                u = User(
                    email=email,
                    full_name=name,
                    role=UserRole.STUDENT,
                    batch_id=b1.id,
                    hashed_password=get_password_hash("password123"),
                    is_active=True
                )
                db.add(u)
            else:
                u.batch_id = b1.id
        
        # Seed 2 Students for Batch 2 (Cohort 3-B)
        batch2_students = [
          ("student4@skagit.edu", "Diana Ross (Cohort 3-B)"),
          ("student5@skagit.edu", "Evan Wright (Cohort 3-B)"),
        ]
        for email, name in batch2_students:
            u = db.query(User).filter(User.email == email).first()
            if not u:
                u = User(
                    email=email,
                    full_name=name,
                    role=UserRole.STUDENT,
                    batch_id=b2.id,
                    hashed_password=get_password_hash("password123"),
                    is_active=True
                )
                db.add(u)
            else:
                u.batch_id = b2.id
        
        # Ensure default student.cohort3@skagit.edu is assigned to Batch 1
        default_student = db.query(User).filter(User.email == "student.cohort3@skagit.edu").first()
        if default_student:
            default_student.batch_id = b1.id

        db.commit()

    @staticmethod
    def list_batches(db: Session) -> List[BatchResponse]:
        BatchService.seed_default_batches(db)
        batches = db.query(Batch).all()
        res = []
        for b in batches:
            students = [
                StudentSummary(id=s.id, full_name=s.full_name, email=s.email)
                for s in b.students
            ]
            res.append(BatchResponse(
                id=b.id,
                name=b.name,
                code=b.code,
                academic_year=b.academic_year,
                description=b.description,
                student_count=len(students),
                students=students,
                created_at=b.created_at
            ))
        return res

    @staticmethod
    def create_batch(db: Session, batch_in: BatchCreate) -> BatchResponse:
        batch = Batch(
            name=batch_in.name,
            code=batch_in.code,
            academic_year=batch_in.academic_year,
            description=batch_in.description
        )
        db.add(batch)
        db.commit()
        db.refresh(batch)

        # Assign selected unassigned students to this new batch
        if batch_in.student_ids:
            students = db.query(User).filter(User.id.in_(batch_in.student_ids)).all()
            for s in students:
                s.batch_id = batch.id
            db.commit()
            db.refresh(batch)

        assigned_students = [
            StudentSummary(id=s.id, full_name=s.full_name, email=s.email)
            for s in batch.students
        ]

        return BatchResponse(
            id=batch.id,
            name=batch.name,
            code=batch.code,
            academic_year=batch.academic_year,
            description=batch.description,
            student_count=len(assigned_students),
            students=assigned_students,
            created_at=batch.created_at
        )

    @staticmethod
    def list_tests(db: Session, current_user: User) -> List[TestResponse]:
        BatchService.seed_default_batches(db)
        query = db.query(Test)
        if current_user.role == UserRole.STUDENT and current_user.batch_id:
            query = query.filter(Test.batches.any(Batch.id == current_user.batch_id))
        
        tests = query.all()
        res = []
        for t in tests:
            batch_summaries = [BatchSummary(id=b.id, name=b.name, code=b.code) for b in t.batches]
            res.append(TestResponse(
                id=t.id,
                title=t.title,
                description=t.description,
                coda_standard=t.coda_standard,
                due_date=t.due_date,
                instructor_id=t.instructor_id,
                batches=batch_summaries,
                created_at=t.created_at
            ))
        return res

    @staticmethod
    def create_test(db: Session, instructor_id: int, test_in: TestCreate) -> TestResponse:
        batches = db.query(Batch).filter(Batch.id.in_(test_in.batch_ids)).all()
        test = Test(
            title=test_in.title,
            description=test_in.description,
            coda_standard=test_in.coda_standard,
            due_date=test_in.due_date,
            instructor_id=instructor_id,
            batches=batches
        )
        db.add(test)
        db.commit()
        db.refresh(test)

        batch_summaries = [BatchSummary(id=b.id, name=b.name, code=b.code) for b in test.batches]
        return TestResponse(
            id=test.id,
            title=test.title,
            description=test.description,
            coda_standard=test.coda_standard,
            due_date=test.due_date,
            instructor_id=test.instructor_id,
            batches=batch_summaries,
            created_at=test.created_at
        )
