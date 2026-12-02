import datetime

from sqlalchemy.orm import Session

from app.models import Achievement, Chapter, ChapterProgress, User, UserAchievement


def complete_chapter_if_ready(
    db: Session,
    progress: ChapterProgress,
    chapter: Chapter,
) -> bool:
    if not progress.quiz_passed or not progress.assignment_approved:
        return False

    already_completed = progress.status in ("approved", "completed")
    progress.status = "approved"
    if progress.completed_at is None:
        progress.completed_at = datetime.datetime.utcnow()

    if not already_completed:
        student = db.query(User).filter(User.id == progress.user_id).first()
        if student and student.profile:
            student.profile.xp += 200

    if chapter.chapter_number == 1:
        badge = db.query(Achievement).filter(
            Achievement.badge_key == "quantum_beginner"
        ).first()
        if badge:
            existing_badge = db.query(UserAchievement).filter(
                UserAchievement.user_id == progress.user_id,
                UserAchievement.achievement_id == badge.id,
            ).first()
            if not existing_badge:
                db.add(UserAchievement(
                    user_id=progress.user_id,
                    achievement_id=badge.id,
                ))

    next_chapter = db.query(Chapter).filter(
        Chapter.chapter_number == chapter.chapter_number + 1
    ).first()
    if next_chapter:
        next_progress = db.query(ChapterProgress).filter(
            ChapterProgress.user_id == progress.user_id,
            ChapterProgress.chapter_id == next_chapter.id,
        ).first()
        if not next_progress:
            db.add(ChapterProgress(
                user_id=progress.user_id,
                chapter_id=next_chapter.id,
                status="in_progress",
                quiz_passed=False,
                assignment_submitted=False,
                assignment_approved=False,
            ))
        elif next_progress.status == "locked":
            next_progress.status = "in_progress"

    return True
