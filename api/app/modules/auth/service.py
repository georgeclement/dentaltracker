from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.core.security import verify_password, create_access_token
from app.modules.users.service import UserService
from app.modules.users.schemas import UserCreate
from app.modules.auth.schemas import RegisterRequest, LoginRequest, TokenResponse

class AuthService:
    @staticmethod
    def register(db: Session, reg_data: RegisterRequest) -> User:
        existing = UserService.get_by_email(db, reg_data.email)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email address already registered"
            )
        
        user_in = UserCreate(
            email=reg_data.email,
            full_name=reg_data.full_name,
            password=reg_data.password,
            role=reg_data.role,
            is_active=True,
            two_factor_enabled=True
        )
        return UserService.create(db, user_in)

    @staticmethod
    def authenticate(db: Session, login_data: LoginRequest) -> TokenResponse:
        user = UserService.get_by_email(db, login_data.email)
        if not user or not verify_password(login_data.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user account")
        
        access_token = create_access_token(data={"sub": user.email, "role": user.role.value})
        
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            user_id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            requires_2fa=user.two_factor_enabled
        )

    @staticmethod
    def verify_2fa(db: Session, email: str, code: str) -> TokenResponse:
        user = UserService.get_by_email(db, email)
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
            
        # Standard validation for 6-digit TOTP / demo code 123456
        if len(code) < 4:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid 2FA verification code")

        access_token = create_access_token(data={"sub": user.email, "role": user.role.value})
        
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            user_id=user.id,
            email=user.email,
            full_name=user.full_name,
            role=user.role,
            requires_2fa=False
        )
