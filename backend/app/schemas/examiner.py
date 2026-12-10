from pydantic import BaseModel, Field, field_validator
from app.schemas.institution import _validate_strict_email, _validate_phone_digits


class CreateExaminerRequest(BaseModel):
    user_id: str = Field(..., min_length=4, max_length=20)
    name: str = Field(..., min_length=2, max_length=100)
    email: str
    phone: str = Field(..., min_length=10, max_length=10)
    password: str = Field(..., min_length=8)
    dob: str | None = None
    institute_id: str | None = None

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        return _validate_strict_email(v, "Email")

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_phone_digits(v, "Phone Number", 10, 10)

class UpdateExaminerRequest(BaseModel):
    user_id: str = Field(..., min_length=4, max_length=20)
    name: str = Field(..., min_length=2, max_length=100)
    email: str
    phone: str = Field(..., min_length=10, max_length=10)
    dob: str | None = None
    is_active: bool = True

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        return _validate_strict_email(v, "Email")

    @field_validator("phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        return _validate_phone_digits(v, "Phone Number", 10, 10)
    
    
class ExaminerResponse(BaseModel):
    id: str
    user_id: str
    name: str
    email: str
    phone: str
    dob: str | None = None
    institute_id: str | None = None
    is_active: bool

    class Config:
        from_attributes = True
        
class ResetPasswordRequest(BaseModel):
    password: str = Field(..., min_length=8)
    
class UpdateExaminerStatusRequest(BaseModel):
    is_active: bool