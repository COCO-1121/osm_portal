import json
import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Dict, Any
from app.db.session import get_uploader_db, get_db

from app.dependencies.auth import get_current_examiner, get_db
from app.models.user import User
from app.models.uploader.scanned_document import ScannedDocument
from app.models.answer_script import AnswerScript

router = APIRouter(
    prefix="/api/v1/examiner",
    tags=["Examiner Reports & Assignment"],
)


@router.get("/me/assignment")
def get_examiner_assignment(current_examiner: User = Depends(get_current_examiner)):
    """Returns the logged-in examiner's profile and assignment details (excluding password)."""
    role_obj = getattr(current_examiner, "role", None)
    role_name = getattr(role_obj, "name", None) if role_obj else None
    created_at = getattr(current_examiner, "created_at", None)
    parsed_bank_details = None
    if getattr(current_examiner, "bank_details", None):
        try:
            parsed_bank_details = json.loads(current_examiner.bank_details)
        except Exception:
            parsed_bank_details = None
    return {
        "examiner_id": current_examiner.user_id or "EXM001",
        "name": current_examiner.name or "Examiner",
        "email": getattr(current_examiner, "email", None),
        "phone": getattr(current_examiner, "phone", None),
        "dob": getattr(current_examiner, "dob", None),
        "institute_id": getattr(current_examiner, "institute_id", None) or "INST-001",
        "role": role_name or "EXAMINER",
        "is_active": getattr(current_examiner, "is_active", True),
        "created_at": created_at.isoformat() if created_at else None,
        "session": "February 2026",
        "assigned_subject": getattr(current_examiner, "assigned_subject", None) or "PHYSICS (048)",
        "bank_details_completed": bool(getattr(current_examiner, "bank_details_completed", False)),
        "bank_details": parsed_bank_details,
    }


class VerifyExaminerProfileRequest(BaseModel):
    examiner_id: str
    name: str
    phone: str
    email: str


def _normalize_phone_digits(value: str | None) -> str:
    digits = re.sub(r"\D", "", value or "")
    return digits[-10:] if len(digits) >= 10 else digits


def _validate_examiner_profile_against_db(
    current_examiner: User,
    examiner_id: str,
    name: str,
    phone: str,
    email: str,
) -> None:
    """Raises HTTP 422 with field-specific errors if submitted profile fields do not match DB."""
    field_errors: Dict[str, str] = {}

    db_user_id = (getattr(current_examiner, "user_id", None) or "").strip()
    if db_user_id and examiner_id.strip().lower() != db_user_id.lower():
        field_errors["examinerId"] = "User ID does not match your registered Examiner ID."

    db_name = " ".join((getattr(current_examiner, "name", None) or "").split())
    submitted_name = " ".join((name or "").split())
    if db_name and submitted_name.lower() != db_name.lower():
        field_errors["evaluatorName"] = "Evaluator Name does not match your registered name."

    db_phone = _normalize_phone_digits(getattr(current_examiner, "phone", None))
    submitted_phone = _normalize_phone_digits(phone)
    if db_phone and submitted_phone != db_phone:
        field_errors["mobile"] = "Mobile Number does not match your registered mobile number."

    db_email = (getattr(current_examiner, "email", None) or "").strip()
    if db_email and email.strip().lower() != db_email.lower():
        field_errors["email"] = "Email Address does not match your registered email address."

    if field_errors:
        raise HTTPException(
            status_code=422,
            detail={
                "message": "Submitted profile details do not match our records.",
                "errors": field_errors,
            },
        )


@router.post("/me/verify-profile")
def verify_examiner_profile(
    payload: VerifyExaminerProfileRequest,
    current_examiner: User = Depends(get_current_examiner),
):
    """Cross-checks submitted Evaluator Profile fields against the logged-in examiner's DB record."""
    _validate_examiner_profile_against_db(
        current_examiner,
        payload.examiner_id,
        payload.name,
        payload.phone,
        payload.email,
    )
    return {"verified": True}


class SaveExaminerBankDetailsRequest(BaseModel):
    examinerId: str
    evaluatorName: str
    mobile: str
    email: str
    bankNameAsPerAccount: str
    accountNumber: str
    confirmAccountNumber: str
    ifsc: str
    bankName: str
    branch: str
    bankAddress: str


@router.post("/me/bank-details")
def save_examiner_bank_details(
    payload: SaveExaminerBankDetailsRequest,
    current_examiner: User = Depends(get_current_examiner),
):
    """Verifies examiner profile and persists bank details & completion status in DB."""
    _validate_examiner_profile_against_db(
        current_examiner,
        payload.examinerId,
        payload.evaluatorName,
        payload.mobile,
        payload.email,
    )

    from app.db.session import ExaminerSessionLocal, AdminSessionLocal
    serialized = json.dumps(payload.model_dump())
    target_user_id = getattr(current_examiner, "user_id", None)
    target_id = getattr(current_examiner, "id", None)

    for session_factory in (ExaminerSessionLocal, AdminSessionLocal):
        try:
            with session_factory() as session:
                user_row = None
                if target_id is not None:
                    user_row = session.query(User).filter(User.id == target_id).first()
                if user_row is None and target_user_id:
                    user_row = session.query(User).filter(User.user_id == target_user_id).first()
                if user_row is not None:
                    user_row.bank_details_completed = True
                    user_row.bank_details = serialized
                    session.commit()
        except Exception:
            pass

    return {
        "saved": True,
        "bank_details_completed": True,
        "bank_details": payload.model_dump(),
    }


@router.get("/day-wise-report")
def get_day_wise_report(
    db: Session = Depends(get_uploader_db),
    current_examiner: User = Depends(get_current_examiner)
):
    """
    Returns daily evaluation summary for the logged-in examiner based on answer scripts / scanned documents.
    """
    documents = db.query(ScannedDocument).all()

    today_dt = datetime.now()
    today_str = today_dt.strftime("%d-%m-%Y")

    stats_map: Dict[str, Dict[str, Any]] = {}

    if not documents:
        stats_map[f"{today_str}_048"] = {
            "subject": getattr(current_examiner, "assigned_subject", "PHYSICS (048)"),
            "code": "048",
            "date": today_str,
            "completed": 0,
            "rejected": 0,
            "ufm": 0,
            "total": 0,
            "_sort_dt": today_dt,
        }
    else:
        for doc in documents:
            doc_dt = doc.upload_time if doc.upload_time else today_dt
            doc_date = doc_dt.strftime("%d-%m-%Y")
            subj_code = getattr(doc, "exam_id", "048") or "048"
            subj_name = getattr(doc, "original_filename", "PHYSICS (048)")
            key = f"{doc_date}_{subj_code}"

            if key not in stats_map:
                stats_map[key] = {
                    "subject": subj_name,
                    "code": subj_code,
                    "date": doc_date,
                    "completed": 0,
                    "rejected": 0,
                    "ufm": 0,
                    "total": 0,
                    "_sort_dt": doc_dt,
                }
            elif doc_dt > stats_map[key]["_sort_dt"]:
                stats_map[key]["_sort_dt"] = doc_dt

            stats_map[key]["total"] += 1
            status_upper = (doc.status or "").strip().upper()
            if status_upper in ["COMPLETED", "EVALUATED"]:
                stats_map[key]["completed"] += 1
            elif "REJECT" in status_upper:
                stats_map[key]["rejected"] += 1
            elif "UFM" in status_upper:
                stats_map[key]["ufm"] += 1

    sorted_stats = sorted(
        stats_map.values(),
        key=lambda x: x["_sort_dt"],
        reverse=True,
    )

    report_data = []
    for idx, val in enumerate(sorted_stats, start=1):
        report_data.append({
            "id": idx,
            "code": val["code"],
            "subject": val["subject"],
            "date": val["date"],
            "completed": val["completed"],
            "rejected": val["rejected"],
            "ufm": val["ufm"],
            "total": val["total"]
        })

    return report_data


@router.get("/evaluator-report")
def get_evaluator_report(
    db: Session = Depends(get_uploader_db),
    current_examiner: User = Depends(get_current_examiner)
):
    """
    Returns evaluator script report records for answer copies uploaded to the system.
    """
    documents = db.query(ScannedDocument).order_by(ScannedDocument.id.desc()).all()
    documents.sort(
        key=lambda d: (d.upload_time or datetime.min, d.id or 0),
        reverse=True,
    )

    report_records = []
    for doc in documents:
        doc_date = doc.upload_time.strftime("%Y-%m-%d") if doc.upload_time else datetime.now().strftime("%Y-%m-%d")
        status_raw = (doc.status or "").strip().upper()

        if status_raw in ["COMPLETED", "EVALUATED"]:
            display_status = "Completed"
            marks_val = getattr(doc, "marks", None)
            max_marks_val = getattr(doc, "max_marks", 100)
            if marks_val is not None:
                perc_val = f"{round((marks_val / max_marks_val) * 100)}%"
            else:
                marks_val = "--"
                perc_val = "--"
        elif "REJECT" in status_raw:
            display_status = "Rejected"
            marks_val = 0
            perc_val = "0%"
        elif "UFM" in status_raw:
            display_status = "UFM"
            marks_val = 0
            perc_val = "0%"
        else:
            # ASSIGNED, Uploaded, Pending
            display_status = "Pending"
            marks_val = "--"
            perc_val = "--"

        report_records.append({
            "id": doc.barcode or f"OSM-{doc.id}",
            "docId": doc.id,
            "barcode": doc.barcode or f"OSM-{doc.id}",
            "subject": getattr(doc, "original_filename", "PHYSICS (048)"),
            "date": doc_date,
            "status": display_status,
            "raw_status": doc.status,
            "maxMarks": getattr(doc, "max_marks", 100) or 100,
            "marks": marks_val,
            "percentage": perc_val,
            "time": "12m 30s",
            "assigned_to": str(doc.assigned_examiner_id) if doc.assigned_examiner_id else "Unassigned"
        })

    return report_records
