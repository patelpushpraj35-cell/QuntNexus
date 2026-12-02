from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import case, func
from sqlalchemy.orm import Session, joinedload
from typing import Dict, Any, List

from app.database import get_db
from app.models import (
    User, StudentProfile, Chapter, Subchapter, SubchapterProgress, ChapterProgress,
    Quiz, QuizAttempt, AssignmentSubmission, UserAchievement, Achievement
)
from app.schemas import StudentDashboardData
from app.auth import get_current_user

router = APIRouter(prefix="/api/student", tags=["Student Profile & Dashboard"])

@router.get("/dashboard", response_model=StudentDashboardData)
def get_student_dashboard(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    total_chapters = db.query(Chapter).filter(Chapter.is_active == True).count()
    
    # Progress records
    progress_list = db.query(ChapterProgress).filter(ChapterProgress.user_id == current_user.id).all()
    progress_by_ch = {p.chapter_id: p for p in progress_list}
    
    completed_chapters_count = sum(1 for p in progress_list if p.status in ["approved", "completed"])
    overall_progress_pct = round((completed_chapters_count / max(1, total_chapters)) * 100.0, 1)
    
    # Find active or recommended chapter
    all_chapters = db.query(Chapter).filter(Chapter.is_active == True).order_by(Chapter.chapter_number.asc()).all()
    
    current_ch = all_chapters[0] if all_chapters else None
    current_status = "in_progress"
    
    for ch in all_chapters:
        p = progress_by_ch.get(ch.id)
        if p and p.status in ["in_progress", "quiz_pending", "quiz_failed", "quiz_passed", "assignment_pending", "submitted"]:
            current_ch = ch
            current_status = p.status
            break
        elif not p or p.status == "locked":
            current_ch = ch
            current_status = "locked"
            break
            
    # Recommended lesson info
    recommended_info = {
        "chapter_id": current_ch.id if current_ch else 1,
        "chapter_number": current_ch.chapter_number if current_ch else 1,
        "title": current_ch.title if current_ch else "Introduction to Quantum Computing",
        "description": current_ch.description if current_ch else "",
        "status": current_status
    }
    
    # Quiz stats
    attempt_stats = db.query(
        func.count(QuizAttempt.id),
        func.avg(QuizAttempt.score_percentage),
        func.coalesce(func.sum(QuizAttempt.time_spent_seconds), 0)
    ).filter(QuizAttempt.user_id == current_user.id).one()
    total_quizzes = attempt_stats[0]
    avg_score = round(attempt_stats[1] or 0.0, 1)
    quiz_time_mins = int(attempt_stats[2]) // 60
    recent_attempts = db.query(QuizAttempt).options(
        joinedload(QuizAttempt.quiz).joinedload(Quiz.chapter)
    ).filter(
        QuizAttempt.user_id == current_user.id
    ).order_by(QuizAttempt.created_at.desc()).limit(3).all()
    
    # Assignment stats
    assignment_stats = db.query(
        func.coalesce(func.sum(case((AssignmentSubmission.status == "approved", 1), else_=0)), 0),
        func.coalesce(func.sum(case((AssignmentSubmission.status == "submitted", 1), else_=0)), 0)
    ).filter(AssignmentSubmission.user_id == current_user.id).one()
    approved_assignments = int(assignment_stats[0])
    pending_assignments = int(assignment_stats[1])
    recent_submissions = db.query(AssignmentSubmission).options(
        joinedload(AssignmentSubmission.assignment)
    ).filter(
        AssignmentSubmission.user_id == current_user.id
    ).order_by(AssignmentSubmission.created_at.desc()).limit(3).all()
    
    # Total learning time estimation (minutes): quiz time + completed subchapters * 10 mins
    completed_sub_count = db.query(SubchapterProgress).filter(
        SubchapterProgress.user_id == current_user.id,
        SubchapterProgress.is_completed == True
    ).count()
    total_time_mins = quiz_time_mins + (completed_sub_count * 8) + 15
    
    # Badges
    user_badges = db.query(UserAchievement).options(
        joinedload(UserAchievement.achievement)
    ).filter(UserAchievement.user_id == current_user.id).all()
    badges_out = []
    first_chapter = next((chapter for chapter in all_chapters if chapter.chapter_number == 1), None)
    first_progress = progress_by_ch.get(first_chapter.id) if first_chapter else None
    has_completed_first_chapter = bool(
        first_progress
        and first_progress.status in ["approved", "completed"]
        and first_progress.quiz_passed
        and first_progress.assignment_approved
    )
    for ub in user_badges:
        ach = ub.achievement
        if ach and ach.badge_key == "quantum_beginner" and not has_completed_first_chapter:
            continue
        if ach:
            badges_out.append({
                "badge_key": ach.badge_key,
                "name": ach.name,
                "name_hi": ach.name_hi,
                "description": ach.description,
                "icon": ach.icon,
                "unlocked_at": ub.unlocked_at
            })
            
    # Recent activity
    recent = []
    for a in recent_attempts:
        recent.append({
            "type": "quiz",
            "title": f"Quiz: {a.quiz.chapter.title if a.quiz and a.quiz.chapter else 'Chapter Quiz'}",
            "status": "Passed" if a.passed else "Failed",
            "score": f"{a.score_percentage}%",
            "timestamp": a.created_at
        })
    for s in recent_submissions:
        recent.append({
            "type": "assignment",
            "title": f"Assignment: {s.assignment.title if s.assignment else 'Chapter Assignment'}",
            "status": s.status.capitalize(),
            "score": None,
            "timestamp": s.created_at
        })
    recent = sorted(recent, key=lambda x: x["timestamp"], reverse=True)[:5]
    
    # Calculate level based on XP: Level 1 = 0-200, Level 2 = 200-500, Level 3 = 500-1000, etc.
    xp = profile.xp
    calculated_level = max(1, int(1 + (xp / 300)))
    if calculated_level != profile.current_level:
        profile.current_level = calculated_level
        db.commit()

    return StudentDashboardData(
        full_name=current_user.full_name,
        email=current_user.email,
        xp=profile.xp,
        streak_count=profile.streak_count,
        current_level=profile.current_level,
        overall_progress_percentage=overall_progress_pct,
        completed_chapters_count=completed_chapters_count,
        total_chapters_count=total_chapters,
        current_chapter_number=current_ch.chapter_number if current_ch else 1,
        current_chapter_title=current_ch.title if current_ch else "",
        current_chapter_status=current_status,
        total_learning_time_minutes=total_time_mins,
        average_quiz_score=avg_score,
        total_quizzes_taken=total_quizzes,
        assignments_approved_count=approved_assignments,
        assignments_pending_count=pending_assignments,
        recommended_chapter=recommended_info,
        recent_activity=recent,
        badges=badges_out
    )
