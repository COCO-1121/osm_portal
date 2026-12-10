from fastapi import APIRouter, Depends, HTTPException, status, Request
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from user_agents import parse

from app.core.security import create_access_token, verify_password
from app.db.session import get_db
from app.models.user import User
from app.models.login_history import LoginHistory
from app.schemas.auth import (
    AdminLoginRequest,
    LoginResponse,
    UserResponse,
)


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"],
)


@router.post(
    "/admin/login",
    response_model=LoginResponse,
)
def admin_login(
    request: Request,
    credentials: AdminLoginRequest,
    db: Session = Depends(get_db),
):
    user_id_clean = credentials.user_id.strip()
    institute_id_clean = credentials.institute_id.strip()
    phone_clean = credentials.phone.strip()
    pwd_raw = credentials.password
    pwd_stripped = pwd_raw.strip()

    print("\n" + "=" * 60, flush=True)
    print("🔑 DEBUG: ADMIN LOGIN FORM INPUTS RECEIVED FROM TEXTBOXES", flush=True)
    print(f"  📥 Admin User ID:   '{user_id_clean}'", flush=True)
    print(f"  📥 Institute ID:    '{institute_id_clean}'", flush=True)
    print(f"  📥 Phone Number:    '{phone_clean}'", flush=True)
    print(f"  📥 Password len:    {len(pwd_raw)}", flush=True)
    print("-" * 60, flush=True)
    print("🔍 CHECKING AGAINST DATABASE RECORDS (osm_admin)...", flush=True)

    # Step 1: Find admin by User ID
    user = db.scalar(
        select(User)
        .options(joinedload(User.role))
        .where(User.user_id == user_id_clean)
    )

    if not user:
        print(f"  ❌ Step 1 (User ID): No user found with user_id = '{user_id_clean}'", flush=True)
        print("⛔ LOGIN RESULT: FAILED (User ID not found in database)", flush=True)
        print("=" * 60 + "\n", flush=True)
        raise HTTPException(
            status_code=401,
            detail="Invalid Admin User ID."
        )

    print(f"  ✅ Step 1 (User ID): Found user '{user.user_id}' ({user.name})", flush=True)

    # Step 2: Check Role
    role_name = user.role.name if user.role else ""
    if role_name == "ADMIN":
        print(f"  ✅ Step 2 (Role): Match! User role is '{role_name}'", flush=True)
    else:
        print(f"  ❌ Step 2 (Role): MISMATCH! User role is '{role_name}', expected 'ADMIN'", flush=True)

    # Step 3: Check Institute ID
    if user.institute_id == institute_id_clean:
        print(f"  ✅ Step 3 (Institute ID): Match! Input '{institute_id_clean}' == DB '{user.institute_id}'", flush=True)
    else:
        print(f"  ❌ Step 3 (Institute ID): MISMATCH! Input '{institute_id_clean}' != DB '{user.institute_id}'", flush=True)

    # Step 4: Check Phone Number (exact or normalized digit match for 10-15 digits)
    db_digits = "".join(filter(str.isdigit, user.phone or ""))
    input_digits = "".join(filter(str.isdigit, phone_clean))
    phone_matches = bool(user.phone) and (
        user.phone.strip() == phone_clean or (bool(input_digits) and db_digits == input_digits)
    )
    if phone_matches:
        print(f"  ✅ Step 4 (Phone Number): Match! Input '{phone_clean}' == DB '{user.phone}'", flush=True)
    else:
        print(f"  ❌ Step 4 (Phone Number): MISMATCH! Input '{phone_clean}' != DB '{user.phone}'", flush=True)

    # Step 5: Check Password
    pwd_match = verify_password(pwd_raw, user.password_hash) or (
        pwd_stripped != pwd_raw and verify_password(pwd_stripped, user.password_hash)
    )
    if pwd_match:
        print(f"  ✅ Step 5 (Password): Match! Password verification passed.", flush=True)
    else:
        print(f"  ❌ Step 5 (Password): MISMATCH! Provided password does not match stored hash.", flush=True)

    print("-" * 60, flush=True)
    if role_name == "ADMIN" and user.institute_id == institute_id_clean and phone_matches and pwd_match:
        print("🎉 LOGIN RESULT: SUCCESSFUL ✅", flush=True)
        print("=" * 60 + "\n", flush=True)
    else:
        print("⛔ LOGIN RESULT: FAILED ❌", flush=True)
        print("=" * 60 + "\n", flush=True)

    if not phone_matches:
        raise HTTPException(
            status_code=401,
            detail="Invalid Phone Number."
        )

    if user.institute_id != institute_id_clean:
        raise HTTPException(
            status_code=401,
            detail="Invalid Institute ID."
        )

    if not pwd_match:
        raise HTTPException(
            status_code=401,
            detail="Incorrect Password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive."
        )

    if role_name != "ADMIN":
        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    access_token = create_access_token(
        subject=str(user.id),
        role=user.role.name,
    )

    # Parse user agent
    user_agent_str = request.headers.get("user-agent", "")
    parsed_ua = parse(user_agent_str)
    browser = f"{parsed_ua.browser.family} {parsed_ua.browser.version_string}".strip()
    device = f"{parsed_ua.os.family} {parsed_ua.device.family}".strip()
    
    # Record login history
    login_record = LoginHistory(
        user_id=user.id,
        ip_address=request.client.host if request.client else None,
        browser=browser if browser else "Unknown",
        device=device if device else "Unknown",
    )
    db.add(login_record)
    db.commit()

    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(
            user_id=user.user_id,
            name=user.name,
            email=user.email,
            phone=user.phone,
            institute_id=user.institute_id,
            role=user.role.name,
        ),
    )