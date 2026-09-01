from typing import Generator, List, Callable
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import decode_access_token
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token", auto_error=False)
security = HTTPBearer(auto_error=False)

def get_current_user(
    token: str = Depends(oauth2_scheme),
    auth_credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
) -> User:
    jwt_token = token or (auth_credentials.credentials if auth_credentials else None)
    
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not jwt_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    payload = decode_access_token(jwt_token)
    if not payload:
        raise credentials_exception
        
    email: str = payload.get("sub")
    if not email:
        raise credentials_exception

    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise credentials_exception
    return user

def get_current_active_user(
    current_user: User = Depends(get_current_user)
) -> User:
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is inactive. You are not permitted to access this resource."
        )
    return current_user

def require_roles(*allowed_roles: UserRole) -> Callable:
    """
    Global RBAC dependency factory to check user authorization across all modules.
    Formats a clear, standardized error message:
    "You are not permitted to access this resource. Required role: INSTRUCTOR"
    """
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role not in allowed_roles:
            roles_formatted = " or ".join([r.value.upper() for r in allowed_roles])
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"You are not permitted to access this resource. Required role: {roles_formatted}"
            )
        return current_user
    return role_checker

# Standardized Global Role Dependency Guards for All Modules
require_instructor = require_roles(UserRole.INSTRUCTOR)
require_student = require_roles(UserRole.STUDENT)
