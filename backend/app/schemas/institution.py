import re
from typing import Optional, List
from pydantic import BaseModel, field_validator

STRICT_EMAIL_REGEX = re.compile(
    r"^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@"
    r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?"
    r"(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$"
)


def _validate_strict_email(value: str, label: str = "Email") -> str:
    cleaned = (value or "").strip()
    if not cleaned or ".." in cleaned or any(ch.isspace() for ch in cleaned) or not STRICT_EMAIL_REGEX.match(cleaned):
        raise ValueError(f"{label} must be a valid email address (e.g. name@domain.com).")
    return cleaned


def _validate_phone_digits(value: str, label: str = "Phone Number", min_digits: int = 10, max_digits: int = 10) -> str:
    cleaned = (value or "").strip()
    # For Super Admin values like "+91 9876543210", validate the local part after "+<country_code> "
    if cleaned.startswith("+") and " " in cleaned:
        prefix, local_part = cleaned.split(" ", 1)
        local_clean = local_part.strip()
        is_valid_chars = bool(re.fullmatch(r"\+\d{1,4}", prefix)) and local_clean.isdigit()
        target_len = len(local_clean)
    else:
        is_valid_chars = cleaned.isdigit()
        target_len = len(cleaned)

    if not is_valid_chars or target_len < min_digits or target_len > max_digits:
        if min_digits == max_digits:
            raise ValueError(f"{label} must contain exactly {min_digits} digits.")
        raise ValueError(f"{label} must contain between {min_digits} and {max_digits} digits.")
    return cleaned


class SuperAdminLoginRequest(BaseModel):
    user_id: str
    password: str


class SuperAdminLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    name: str
    role: str = "SUPER_ADMIN"


class InstitutionLoginRequest(BaseModel):
    institute_id: str
    password: str


class InstitutionLoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    institute_id: str
    name: str


class CreateInstitutionRequest(BaseModel):
    name: str                       # Institution Name
    institute_id: str               # Institution Code (e.g. INST001)
    institution_type: str           # University / College / Institute
    email: str                      # Official Email
    phone: str                      # Official Phone Number
    address: str                    # Address
    city: str                       # City
    state: str                      # State
    pincode: str                    # Postal code
    contact_person_name: str        # Main contact person
    contact_person_email: str       # Contact email
    contact_person_phone: str       # Contact phone
    password: str                   # Password for Institution Login

    @field_validator("email")
    @classmethod
    def check_official_email(cls, v: str) -> str:
        return _validate_strict_email(v, "Official Email")

    @field_validator("contact_person_email")
    @classmethod
    def check_contact_email(cls, v: str) -> str:
        return _validate_strict_email(v, "Contact Person Email")

    @field_validator("phone")
    @classmethod
    def check_official_phone(cls, v: str) -> str:
        return _validate_phone_digits(v, "Official Phone Number")

    @field_validator("contact_person_phone")
    @classmethod
    def check_contact_phone(cls, v: str) -> str:
        return _validate_phone_digits(v, "Contact Person Phone Number")


class InstitutionResponse(BaseModel):
    id: Optional[str] = None
    name: str
    institute_id: str
    institution_type: str
    email: str
    phone: str
    address: str
    city: str
    state: str
    pincode: str
    contact_person_name: str
    contact_person_email: str
    contact_person_phone: str
    status: str
    created_at: Optional[str] = None
    admin_count: Optional[int] = 0
    uploader_count: Optional[int] = 0


class UpdateInstitutionStatusRequest(BaseModel):
    status: str  # Active / Inactive


class CreateAdminRequest(BaseModel):
    user_id: str          # ID
    password: str         # Password
    phone: str            # Phone No
    institute_id: str     # Institute ID
    name: Optional[str] = "Admin User"
    email: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def check_admin_phone(cls, v: str) -> str:
        return _validate_phone_digits(v, "Admin Phone Number")

    @field_validator("email")
    @classmethod
    def check_admin_email(cls, v: Optional[str]) -> Optional[str]:
        if v and v.strip():
            return _validate_strict_email(v, "Admin Email")
        return None


class CreateUploaderRequest(BaseModel):
    user_id: str          # ID
    password: str         # Password
    phone: str            # Phone No
    name: Optional[str] = "Uploader User"
    email: Optional[str] = None
    institute_id: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def check_uploader_phone(cls, v: str) -> str:
        return _validate_phone_digits(v, "Uploader Phone Number")

    @field_validator("email")
    @classmethod
    def check_uploader_email(cls, v: Optional[str]) -> Optional[str]:
        if v and v.strip():
            return _validate_strict_email(v, "Uploader Email")
        return None


class CreatedAccountResponse(BaseModel):
    user_id: str
    name: str
    phone: Optional[str] = None
    institute_id: str
    role: str
    created_at: Optional[str] = None


from datetime import date

class CreateExamRequest(BaseModel):
    exam_code: str
    exam_date: date
    num_students: int
    institute_id: str
    name: Optional[str] = None


class ExamResponse(BaseModel):
    id: int
    exam_code: Optional[str] = None
    name: str
    exam_date: date
    num_students: Optional[int] = None
    institute_id: Optional[str] = None
    created_at: Optional[str] = None
