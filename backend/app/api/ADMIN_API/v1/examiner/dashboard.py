from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.dependencies.auth import get_current_examiner, get_db
from app.models.uploader.scanned_document import ScannedDocument

router = APIRouter(prefix="/api/v1/examiner/dashboard", tags=["Examiner Dashboard"])


from datetime import date, datetime, timezone


def _to_naive_utc(dt: datetime | None) -> datetime:
    if dt is None:
        return datetime.min
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt
from app.db.session import get_uploader_db
from app.models.user import User


@router.get("", response_model=dict)
@router.get("/", response_model=dict)
def get_dashboard(
    current_examiner = Depends(get_current_examiner),
    db: Session = Depends(get_uploader_db)
):
    all_documents = db.query(ScannedDocument).order_by(ScannedDocument.id.desc()).all()

    completed_docs = [d for d in all_documents if (d.status or "").strip().upper() in ["COMPLETED", "EVALUATED"]]
    rejected_docs = [d for d in all_documents if "REJECT" in (d.status or "").strip().upper()]
    ufm_docs = [d for d in all_documents if "UFM" in (d.status or "").strip().upper()]
    assigned_docs = [d for d in all_documents if (d.status or "").strip().upper() in ["ASSIGNED", "UPLOADED", "PENDING"]]

    today_str = date.today().strftime("%Y-%m-%d")
    today_completed = [
        d for d in completed_docs 
        if d.upload_time and d.upload_time.strftime("%Y-%m-%d") == today_str
    ]

    assigned_subject_name = getattr(current_examiner, "assigned_subject", None) or "PHYSICS (048)"

    # Determine first pending script barcode to allow instant Start navigation
    first_barcode = assigned_docs[0].barcode if assigned_docs else (all_documents[0].barcode if all_documents else "048")

    # Count scripts returned to examiner from Admin DB (both rejections & UFM)
    returned_count = len(rejected_docs)
    try:
        from app.db.session import AdminSessionLocal
        from app.models.answer_script import AnswerScript
        with AdminSessionLocal() as admin_db:
            db_returned = admin_db.query(AnswerScript).filter(
                AnswerScript.status == "RETURNED_TO_EXAMINER"
            ).count()
            if db_returned > 0:
                returned_count = db_returned
    except Exception:
        pass

    assigned_subjects = [
        {
            "id": 1,
            "code": "048",
            "first_barcode": first_barcode,
            "name": assigned_subject_name,
            "available": len(assigned_docs) if len(assigned_docs) > 0 else len(all_documents),
            "completed": len(completed_docs),
            "rejected": returned_count,
            "ufm": len(ufm_docs)
        }
    ]

    return {
        "examiner_id": getattr(current_examiner, "user_id", None) or "EXM001",
        "name": getattr(current_examiner, "name", "Examiner"),
        "total_eval_completed": len(completed_docs),
        "today_eval_completed": len(today_completed),
        "assigned_subjects": assigned_subjects,
        "total_assigned": len(assigned_docs) if len(assigned_docs) > 0 else len(all_documents)
    }

@router.get("/assigned-copies")
def get_assigned_copies(
    current_examiner = Depends(get_current_examiner),
    db: Session = Depends(get_uploader_db)
):
    """
    Dedicated endpoint to fetch assigned copies for the logged-in examiner.
    """
    # Find matching uploader DB user for this examiner
    uploader_examiner = db.query(User).filter(
        (User.id == current_examiner.id) | (User.user_id == current_examiner.user_id)
    ).first()
    target_id = uploader_examiner.id if uploader_examiner else current_examiner.id

    active_statuses = ["ASSIGNED", "UPLOADED", "PENDING"]
    copies = db.query(ScannedDocument).filter(
        (ScannedDocument.assigned_examiner_id == target_id) | (ScannedDocument.assigned_examiner_id == current_examiner.id),
        func.upper(func.trim(ScannedDocument.status)).in_(active_statuses)
    ).order_by(ScannedDocument.id.desc()).all()

    # If distribution assigned them generally, fallback to all available active copies
    if not copies:
        copies = db.query(ScannedDocument).filter(
            func.upper(func.trim(ScannedDocument.status)).in_(active_statuses)
        ).order_by(ScannedDocument.id.desc()).all()

    # Fetch Admin-returned scripts so Examiner's Subject Assignment & Main Assessment
    # reflect Admin RETURN_TO_EXAMINER decisions (including Admin-only seeded scripts)
    returned_scripts_by_barcode = {}
    try:
        from app.db.session import AdminSessionLocal
        from app.models.answer_script import AnswerScript
        with AdminSessionLocal() as admin_db:
            returned_rows = admin_db.query(AnswerScript).filter(
                AnswerScript.status == "RETURNED_TO_EXAMINER"
            ).all()
            for r in returned_rows:
                if r.barcode:
                    returned_scripts_by_barcode[r.barcode] = r
    except Exception:
        pass

    formatted_copies = []
    seen_barcodes = set()
    for c in copies:
        bcode = c.barcode or f"OSM-{c.id}"
        seen_barcodes.add(bcode)
        is_returned = bcode in returned_scripts_by_barcode
        doc_ts = _to_naive_utc(c.upload_time or c.updated_at or c.created_at)
        if is_returned:
            script = returned_scripts_by_barcode[bcode]
            script_ts = _to_naive_utc(script.updated_at or script.created_at)
            action_ts = max(doc_ts, script_ts)
        else:
            action_ts = doc_ts
        formatted_copies.append({
            "id": c.id,
            "docId": c.id,
            "barcode": bcode,
            "original_filename": c.original_filename,
            "subject": getattr(c, "original_filename", "PHYSICS (048)"),
            "status": "Returned to Examiner" if is_returned else c.status,
            "upload_time": c.upload_time.isoformat() if c.upload_time else None,
            "_sort_ts": action_ts,
        })

    # Include any Admin-returned AnswerScripts not present in Uploader ScannedDocument
    for bcode, script in returned_scripts_by_barcode.items():
        if bcode not in seen_barcodes:
            action_ts = _to_naive_utc(script.updated_at or script.created_at)
            formatted_copies.append({
                "id": str(script.id),
                "docId": None,
                "barcode": bcode,
                "original_filename": script.subject or f"{bcode}.pdf",
                "subject": script.subject or "Theory Examination",
                "status": "Returned to Examiner",
                "upload_time": script.updated_at.isoformat() if script.updated_at else (script.created_at.isoformat() if script.created_at else None),
                "_sort_ts": action_ts,
            })

    formatted_copies.sort(key=lambda x: x["_sort_ts"], reverse=True)
    for item in formatted_copies:
        item.pop("_sort_ts", None)

    return {
        "copies": formatted_copies,
        "count": len(formatted_copies)
    }
