import os
import uuid
import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional

from app.database import get_db
from app.config import settings
from app.models import (
    User, Chapter, Assignment, AssignmentSubmission, ChapterProgress
)
from app.schemas import AssignmentDetail, AssignmentSubmissionOut
from app.auth import get_current_user

router = APIRouter(prefix="/api/assignments", tags=["Assignments"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".jpg", ".jpeg", ".png", ".zip"}
MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB

@router.get("/chapter/{chapter_id}", response_model=AssignmentDetail)
def get_assignment_for_chapter(chapter_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    assignment = db.query(Assignment).filter(Assignment.chapter_id == chapter_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="No assignment configured for this chapter")
        
    prog = db.query(ChapterProgress).filter(
        ChapterProgress.user_id == current_user.id,
        ChapterProgress.chapter_id == chapter_id
    ).first()
    
    # Get latest submission for current user if any
    latest_sub = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment.id,
        AssignmentSubmission.user_id == current_user.id
    ).order_by(AssignmentSubmission.created_at.desc()).first()
    
    sub_dict = None
    if latest_sub:
        sub_dict = {
            "id": latest_sub.id,
            "file_name": latest_sub.file_name,
            "file_size": latest_sub.file_size,
            "status": latest_sub.status,
            "admin_feedback": latest_sub.admin_feedback,
            "created_at": latest_sub.created_at,
            "submission_notes": latest_sub.submission_notes
        }
        
    return AssignmentDetail(
        id=assignment.id,
        chapter_id=assignment.chapter_id,
        title=assignment.title,
        title_hi=assignment.title_hi,
        description=assignment.description,
        description_hi=assignment.description_hi,
        instructions=assignment.instructions,
        instructions_hi=assignment.instructions_hi,
        max_score=assignment.max_score,
        user_submission=sub_dict
    )


@router.post("/upload/{assignment_id}")
async def upload_assignment_submission(
    assignment_id: int,
    file: UploadFile = File(...),
    submission_notes: Optional[str] = Form(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    assignment = db.query(Assignment).filter(Assignment.id == assignment_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
        
    # Check that quiz is passed
    prog = db.query(ChapterProgress).filter(
        ChapterProgress.user_id == current_user.id,
        ChapterProgress.chapter_id == assignment.chapter_id
    ).first()
    
    if current_user.role != "admin":
        if not prog or not prog.quiz_passed:
            raise HTTPException(
                status_code=403,
                detail="You must pass the chapter quiz with at least 70% before uploading your assignment."
            )
            
    if not file.filename:
        raise HTTPException(status_code=400, detail="Uploaded file must have a name.")
    if submission_notes and len(submission_notes) > 5000:
        raise HTTPException(status_code=400, detail="Submission notes cannot exceed 5,000 characters.")

    safe_file_name = file.filename.replace("\\", "/").rsplit("/", 1)[-1]
    file_ext = os.path.splitext(safe_file_name)[1].lower()
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{file_ext}'. Allowed formats: PDF, DOCX, PNG, JPG, ZIP."
        )
        
    contents = await file.read(MAX_FILE_SIZE + 1)
    file_size = len(contents)
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds maximum allowed size of 15 MB")
        
    # Save file securely
    unique_filename = f"assign_{assignment_id}_u{current_user.id}_{uuid.uuid4().hex[:8]}{file_ext}"
    dest_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    with open(dest_path, "wb") as f:
        f.write(contents)
        
    # Create or update submission record
    sub = AssignmentSubmission(
        assignment_id=assignment.id,
        user_id=current_user.id,
        file_path=dest_path,
        file_name=safe_file_name,
        file_size=file_size,
        file_type=file_ext.lstrip('.').upper(),
        submission_notes=submission_notes,
        status="submitted"
    )
    db.add(sub)
    
    if prog:
        prog.assignment_submitted = True
        prog.status = "submitted"
        
    db.commit()
    db.refresh(sub)
    
    return {
        "success": True,
        "submission_id": sub.id,
        "file_name": sub.file_name,
        "status": sub.status,
        "message": "Assignment uploaded successfully. Your submission is now pending instructor review."
    }


@router.get("/download/{submission_id}")
def download_submission_file(submission_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sub = db.query(AssignmentSubmission).filter(AssignmentSubmission.id == submission_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission record not found")
        
    if current_user.role != "admin" and sub.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Forbidden: You can only download your own submissions")
        
    if not os.path.exists(sub.file_path):
        raise HTTPException(status_code=404, detail="File not found on server storage")
        
    return FileResponse(
        path=sub.file_path,
        filename=sub.file_name,
        media_type="application/octet-stream"
    )


@router.get("/my-submissions", response_model=List[AssignmentSubmissionOut])
def get_my_submissions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    subs = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.user_id == current_user.id
    ).order_by(AssignmentSubmission.created_at.desc()).all()
    
    res = []
    for s in subs:
        ch = s.assignment.chapter if s.assignment else None
        res.append(AssignmentSubmissionOut(
            id=s.id,
            assignment_id=s.assignment_id,
            user_id=s.user_id,
            student_name=current_user.full_name,
            student_email=current_user.email,
            chapter_number=ch.chapter_number if ch else 0,
            chapter_title=ch.title if ch else "",
            file_name=s.file_name,
            file_size=s.file_size,
            file_type=s.file_type,
            submission_notes=s.submission_notes,
            status=s.status,
            admin_feedback=s.admin_feedback,
            created_at=s.created_at,
            updated_at=s.updated_at
        ))
    return res
