from app.models.user import User
from sqlalchemy.orm import Session
from app.schemas.auth import LoginRequest
from app.utils.password import verify_password

def normalize_dob(dob_str: str | None) -> str | None:
    if not dob_str:
        return None
    dob_str = dob_str.strip()
    if len(dob_str) == 10 and dob_str[4] == '-' and dob_str[7] == '-':
        parts = dob_str.split('-')
        return f"{parts[2]}/{parts[1]}/{parts[0]}"
    return dob_str

def login_user(db: Session, data: LoginRequest):
    examiner_id_clean = (data.examiner_id or "").strip()
    institute_id_clean = (data.institute_id or "").strip()
    contact_clean = (data.contact or "").strip()
    dob_clean = (data.dob or "").strip()
    password_raw = data.password or ""
    password_stripped = password_raw.strip()

    print("\n" + "=" * 60, flush=True)
    print("🔑 DEBUG: EXAMINER LOGIN FORM INPUTS RECEIVED FROM TEXTBOXES", flush=True)
    print(f"  📥 Examiner User ID: '{examiner_id_clean}'", flush=True)
    print(f"  📥 Institute ID:     '{institute_id_clean}'", flush=True)
    print(f"  📥 Contact (Email/Phone): '{contact_clean}'", flush=True)
    print(f"  📥 DOB:              '{dob_clean}'", flush=True)
    print(f"  📥 Password len:     {len(password_raw)}", flush=True)
    print("-" * 60, flush=True)
    print("🔍 CHECKING AGAINST DATABASE RECORDS...", flush=True)

    # Step 1: Query user by user_id
    user = db.query(User).filter(User.user_id == examiner_id_clean).first()

    if not user:
        print(f"  ❌ Step 1 (User ID): No user found with user_id = '{examiner_id_clean}'", flush=True)
        print("⛔ LOGIN RESULT: FAILED (User ID not found in database)", flush=True)
        print("=" * 60 + "\n", flush=True)
        return None

    print(f"  ✅ Step 1 (User ID): Found user '{user.user_id}' ({user.name})", flush=True)

    # Step 2: Check Institute ID
    institute_match = (user.institute_id == institute_id_clean)

    if institute_match:
        print(f"  ✅ Step 2 (Institute ID): Match! Input '{institute_id_clean}' == DB '{user.institute_id}'", flush=True)
    else:
        print(f"  ❌ Step 2 (Institute ID): MISMATCH! Input '{institute_id_clean}' != DB '{user.institute_id}'", flush=True)

    # Step 3: Check Contact (case-insensitive email or normalized phone digits)
    input_digits = "".join(filter(str.isdigit, contact_clean))
    db_digits = "".join(filter(str.isdigit, user.phone or ""))
    email_match = bool(user.email) and (contact_clean.lower() == user.email.strip().lower())
    phone_match = bool(user.phone) and (
        contact_clean == user.phone.strip()
        or (
            bool(input_digits)
            and (
                input_digits == db_digits
                or (len(input_digits) == 10 and len(db_digits) > 10 and db_digits.endswith(input_digits))
            )
        )
    )
    contact_match = email_match or phone_match

    if contact_match:
        print(f"  ✅ Step 3 (Contact): Match! Input '{contact_clean}' matches DB (Email: '{user.email}', Phone: '{user.phone}')", flush=True)
    else:
        print(f"  ❌ Step 3 (Contact): MISMATCH! Input '{contact_clean}' does not match DB (Email: '{user.email}', Phone: '{user.phone}')", flush=True)

    # Step 4: Check DOB if stored
    dob_match = True
    if getattr(user, "dob", None) and dob_clean:
        user_dob_norm = normalize_dob(user.dob)
        data_dob_norm = normalize_dob(dob_clean)
        dob_match = (user_dob_norm == data_dob_norm)
        if dob_match:
            print(f"  ✅ Step 4 (DOB): Match! Input '{dob_clean}' ({data_dob_norm}) == DB '{user.dob}' ({user_dob_norm})", flush=True)
        else:
            print(f"  ❌ Step 4 (DOB): MISMATCH! Input '{dob_clean}' ({data_dob_norm}) != DB '{user.dob}' ({user_dob_norm})", flush=True)

    # Step 5: Check Password
    pwd_match = verify_password(password_raw, user.password_hash) or (
        password_stripped != password_raw and verify_password(password_stripped, user.password_hash)
    )

    if pwd_match:
        print("  ✅ Step 5 (Password): Match! Password verification passed.", flush=True)
    else:
        print("  ❌ Step 5 (Password): MISMATCH! Provided password does not match stored hash.", flush=True)

    print("-" * 60, flush=True)
    if institute_match and contact_match and pwd_match and dob_match:
        print("🎉 LOGIN RESULT: SUCCESSFUL ✅", flush=True)
        print("=" * 60 + "\n", flush=True)
        return user
    else:
        print("⛔ LOGIN RESULT: FAILED ❌", flush=True)
        print("=" * 60 + "\n", flush=True)
        return None