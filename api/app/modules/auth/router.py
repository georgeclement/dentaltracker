from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.modules.users.schemas import UserResponse
from app.modules.auth.schemas import RegisterRequest, LoginRequest, TokenResponse, TwoFactorVerifyRequest
from app.modules.auth.service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication Module"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(reg_data: RegisterRequest, db: Session = Depends(get_db)):
    """Register a new user account (Student or Instructor)."""
    return AuthService.register(db, reg_data)

@router.post("/login", response_model=TokenResponse)
def login(login_data: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate user with email and password."""
    return AuthService.authenticate(db, login_data)

@router.post("/verify-2fa", response_model=TokenResponse)
def verify_two_factor(verify_data: TwoFactorVerifyRequest, db: Session = Depends(get_db)):
    """Verify 2FA authentication code (RFP Requirement)."""
    return AuthService.verify_2fa(db, verify_data.email, verify_data.code)

@router.post("/token", response_model=TokenResponse, include_in_schema=True)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Swagger UI OAuth2 Password form authentication."""
    login_data = LoginRequest(email=form_data.username, password=form_data.password)
    return AuthService.authenticate(db, login_data)
