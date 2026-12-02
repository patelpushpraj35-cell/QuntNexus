import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List, Dict, Any, Optional

from app.database import get_db
from app.models import (
    User, StudentProfile, Chapter, Subchapter, Quiz, QuizQuestion, QuizAttempt,
    Assignment, AssignmentSubmission, ChapterProgress, Achievement, UserAchievement
)
from app.schemas import AdminAnalytics, AssignmentSubmissionOut, AssignmentReviewRequest
from app.auth import require_admin
from app.services.progression_service import complete_chapter_if_ready

router = APIRouter(prefix="/api/admin", tags=["Administrator Dashboard"])

@router.get("/analytics", response_model=AdminAnalytics)
def get_admin_analytics(admin_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    total_students = db.query(User).filter(User.role == "student").count()
    
    # Active students in last 7 days
    seven_days_ago = datetime.datetime.utcnow() - datetime.timedelta(days=7)
    active_students_7d = db.query(StudentProfile).filter(StudentProfile.last_active_date >= seven_days_ago).count()
    
    # Chapter completion stats across all chapters
    chapters = db.query(Chapter).filter(Chapter.is_active == True).order_by(Chapter.chapter_number.asc()).all()
    ch_stats = []
    for ch in chapters:
        completed_for_ch = db.query(ChapterProgress).filter(
            ChapterProgress.chapter_id == ch.id,
            ChapterProgress.status.in_(["approved", "completed"])
        ).count()
        in_prog_for_ch = db.query(ChapterProgress).filter(
            ChapterProgress.chapter_id == ch.id,
            ChapterProgress.status.in_(["in_progress", "quiz_pending", "quiz_passed", "submitted"])
        ).count()
        ch_stats.append({
            "chapter_number": ch.chapter_number,
            "title": ch.title,
            "completed_count": completed_for_ch,
            "in_progress_count": in_prog_for_ch
        })
        
    # Average quiz score
    attempts = db.query(QuizAttempt).all()
    avg_score = round(sum(a.score_percentage for a in attempts) / max(1, len(attempts)), 1) if attempts else 0.0
    
    # Assignments
    pending_assignments = db.query(AssignmentSubmission).filter(AssignmentSubmission.status == "submitted").count()
    total_assignments_submitted = db.query(AssignmentSubmission).count()
    
    # Recent submissions
    recent_subs_db = db.query(AssignmentSubmission).order_by(AssignmentSubmission.created_at.desc()).limit(10).all()
    recent_subs = []
    for s in recent_subs_db:
        ch = s.assignment.chapter if s.assignment else None
        recent_subs.append(AssignmentSubmissionOut(
            id=s.id,
            assignment_id=s.assignment_id,
            user_id=s.user_id,
            student_name=s.user.full_name if s.user else "Unknown Student",
            student_email=s.user.email if s.user else "",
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
        
    # Score distribution brackets
    score_brackets = [
        {"range": "0-50%", "count": sum(1 for a in attempts if a.score_percentage < 50)},
        {"range": "50-69%", "count": sum(1 for a in attempts if 50 <= a.score_percentage < 70)},
        {"range": "70-85%", "count": sum(1 for a in attempts if 70 <= a.score_percentage < 85)},
        {"range": "85-100%", "count": sum(1 for a in attempts if a.score_percentage >= 85)},
    ]
    
    return AdminAnalytics(
        total_students=total_students,
        active_students_7d=active_students_7d,
        chapter_completion_stats=ch_stats,
        average_quiz_score=avg_score,
        pending_assignments_count=pending_assignments,
        total_assignments_submitted=total_assignments_submitted,
        recent_submissions=recent_subs,
        score_distribution=score_brackets
    )


@router.get("/students")
def list_students(
    search: Optional[str] = None,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(User).filter(User.role == "student")
    if search:
        s_term = f"%{search.lower()}%"
        query = query.filter((User.full_name.ilike(s_term)) | (User.email.ilike(s_term)))
        
    students = query.order_by(User.created_at.desc()).all()
    result = []
    
    for st in students:
        p = st.profile
        completed_chapters = db.query(ChapterProgress).filter(
            ChapterProgress.user_id == st.id,
            ChapterProgress.status.in_(["approved", "completed"])
        ).count()
        attempts = db.query(QuizAttempt).filter(QuizAttempt.user_id == st.id).all()
        avg_score = round(sum(a.score_percentage for a in attempts) / max(1, len(attempts)), 1) if attempts else 0.0
        
        result.append({
            "id": st.id,
            "full_name": st.full_name,
            "email": st.email,
            "phone_number": st.phone_number,
            "is_active": st.is_active,
            "created_at": st.created_at,
            "xp": p.xp if p else 0,
            "streak_count": p.streak_count if p else 0,
            "current_level": p.current_level if p else 1,
            "completed_chapters": completed_chapters,
            "average_quiz_score": avg_score,
            "total_quizzes": len(attempts)
        })
    return result


@router.get("/assignments/submissions", response_model=List[AssignmentSubmissionOut])
def list_assignment_submissions(
    status_filter: Optional[str] = None,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    query = db.query(AssignmentSubmission)
    if status_filter and status_filter != "all":
        query = query.filter(AssignmentSubmission.status == status_filter)
        
    subs = query.order_by(AssignmentSubmission.created_at.desc()).all()
    res = []
    for s in subs:
        ch = s.assignment.chapter if s.assignment else None
        res.append(AssignmentSubmissionOut(
            id=s.id,
            assignment_id=s.assignment_id,
            user_id=s.user_id,
            student_name=s.user.full_name if s.user else "Unknown",
            student_email=s.user.email if s.user else "",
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


@router.post("/assignments/review")
def review_assignment(
    req: AssignmentReviewRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    sub = db.query(AssignmentSubmission).filter(AssignmentSubmission.id == req.submission_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Submission not found")
        
    if req.status not in ["approved", "rejected"]:
        raise HTTPException(status_code=400, detail="Status must be 'approved' or 'rejected'")
        
    sub.status = req.status
    sub.admin_feedback = req.admin_feedback
    sub.reviewed_by = admin_user.id
    sub.reviewed_at = datetime.datetime.utcnow()
    
    chapter = sub.assignment.chapter if sub.assignment else None
    if chapter:
        prog = db.query(ChapterProgress).filter(
            ChapterProgress.user_id == sub.user_id,
            ChapterProgress.chapter_id == chapter.id
        ).first()
        
        if prog:
            if req.status == "approved":
                prog.assignment_approved = True
                if prog.quiz_passed:
                    complete_chapter_if_ready(db, prog, chapter)
                else:
                    prog.status = "quiz_pending"
            else:
                # Rejected
                prog.status = "quiz_passed"  # Can resubmit assignment
                
    db.commit()
    return {
        "success": True,
        "submission_id": sub.id,
        "status": sub.status,
        "message": f"Assignment marked as {sub.status}." + (" Next chapter unlocked for student." if req.status == "approved" else "")
    }


@router.post("/chapters/create")
def create_chapter(data: Dict[str, Any], admin_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    max_num = db.query(func.max(Chapter.chapter_number)).scalar() or 0
    new_num = max_num + 1
    
    ch = Chapter(
        chapter_number=new_num,
        title=data.get("title", f"Chapter {new_num}"),
        title_hi=data.get("title_hi"),
        description=data.get("description", ""),
        description_hi=data.get("description_hi"),
        learning_objectives=data.get("learning_objectives", []),
        order_index=new_num
    )
    db.add(ch)
    db.commit()
    db.refresh(ch)
    return {"success": True, "chapter_id": ch.id, "chapter_number": ch.chapter_number}


@router.put("/chapters/{chapter_id}")
def update_chapter(chapter_id: int, data: Dict[str, Any], admin_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    ch = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not ch:
        raise HTTPException(status_code=404, detail="Chapter not found")
        
    for field in ["title", "title_hi", "description", "description_hi", "summary", "summary_hi"]:
        if field in data:
            setattr(ch, field, data[field])
            
    if "learning_objectives" in data:
        ch.learning_objectives = data["learning_objectives"]
        
    db.commit()
    return {"success": True, "chapter_id": ch.id}


@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: int, admin_user: User = Depends(require_admin), db: Session = Depends(get_db)):
    ch = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not ch:
        raise HTTPException(status_code=404, detail="Chapter not found")
    db.delete(ch)
    db.commit()
    return {"success": True, "message": f"Chapter {chapter_id} deleted"}
