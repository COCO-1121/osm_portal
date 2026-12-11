from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_examiner_db
from app.schemas.auth import LoginRequest
from app.services.auth_service import authenticate_examiner

router = APIRouter(
    prefix="/api/v1/examiner/auth",
    tags=["Examiner Auth"],
)


@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_examiner_db)):

    user, field_errors = authenticate_examiner(db, data)

    if not user or field_errors:
        raise HTTPException(
            status_code=401,
            detail={
                "message": "Login verification failed.",
                "errors": field_errors or {"userId": "User ID not found."},
            },
        )

    from app.utils.jwt import create_access_token
    from datetime import timedelta
    import json
    # Create JWT token with examiner_id as subject
    access_token = create_access_token({"sub": str(user.id)}, expires_delta=timedelta(minutes=30))
    parsed_bank_details = None
    if getattr(user, "bank_details", None):
        try:
            parsed_bank_details = json.loads(user.bank_details)
        except Exception:
            parsed_bank_details = None
    return {
        "access_token": access_token,
        "message": "Login Successful",
        "examiner_id": user.user_id,
        "name": user.name,
        "institute_id": getattr(user, "institute_id", None) or "INST-001",
        "role": user.role.name if user.role else "EXAMINER",
        "bank_details_completed": bool(getattr(user, "bank_details_completed", False)),
        "bank_details": parsed_bank_details,
    }