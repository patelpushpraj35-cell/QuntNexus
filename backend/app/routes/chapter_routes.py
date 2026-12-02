from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload
from typing import List
import datetime

from app.database import get_db
from app.models import (
    User, Chapter, Subchapter, SubchapterProgress, ChapterProgress, Quiz, Assignment
)
from app.schemas import ChapterOverview, ChapterDetail, SubchapterDetail, SubchapterSummary
from app.auth import get_current_user

router = APIRouter(prefix="/api/chapters", tags=["Chapters & LMS"])

def get_or_create_chapter_progress(user_id: int, chapter_id: int, chapter_number: int, db: Session) -> ChapterProgress:
    prog = db.query(ChapterProgress).filter(
        ChapterProgress.user_id == user_id,
        ChapterProgress.chapter_id == chapter_id
    ).first()
    
    if not prog:
        # Chapter 1 is unlocked by default
        initial_status = "in_progress" if chapter_number == 1 else "locked"
        prog = ChapterProgress(
            user_id=user_id,
            chapter_id=chapter_id,
            status=initial_status,
            quiz_passed=False,
            assignment_submitted=False,
            assignment_approved=False
        )
        db.add(prog)
        db.commit()
        db.refresh(prog)
    return prog


@router.get("/", response_model=List[ChapterOverview])
@router.get("", response_model=List[ChapterOverview], include_in_schema=False)
def get_all_chapters(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    chapters = db.query(Chapter).options(
        selectinload(Chapter.subchapters)
    ).filter(Chapter.is_active == True).order_by(Chapter.chapter_number.asc()).all()
    result = []
    
    # Get all progress records for user
    user_progress = {
        p.chapter_id: p for p in db.query(ChapterProgress).filter(ChapterProgress.user_id == current_user.id).all()
    }

    missing_progress = [
        ChapterProgress(
            user_id=current_user.id,
            chapter_id=chapter.id,
            status="in_progress" if chapter.chapter_number == 1 else "locked",
            quiz_passed=False,
            assignment_submitted=False,
            assignment_approved=False,
        )
        for chapter in chapters
        if chapter.id not in user_progress
    ]
    if missing_progress:
        db.add_all(missing_progress)
        db.flush()
        user_progress.update({progress.chapter_id: progress for progress in missing_progress})
    
    # Completed subchapters for user
    completed_subs = set(
        p.subchapter_id for p in db.query(SubchapterProgress).filter(
            SubchapterProgress.user_id == current_user.id,
            SubchapterProgress.is_completed == True
        ).all()
    )
    
    for ch in chapters:
        prog = user_progress.get(ch.id)
        # Admin can view all chapters as unlocked
        is_unlocked = (current_user.role == "admin") or (prog.status != "locked")
        
        subs_summaries = []
        for s in ch.subchapters:
            subs_summaries.append(SubchapterSummary(
                id=s.id,
                subchapter_number=s.subchapter_number,
                title=s.title,
                title_hi=s.title_hi,
                order_index=s.order_index,
                is_completed=(s.id in completed_subs)
            ))
            
        completed_count = sum(1 for s in subs_summaries if s.is_completed)
        
        result.append(ChapterOverview(
            id=ch.id,
            chapter_number=ch.chapter_number,
            title=ch.title,
            title_hi=ch.title_hi,
            description=ch.description,
            description_hi=ch.description_hi,
            learning_objectives=ch.learning_objectives or [],
            learning_objectives_hi=ch.learning_objectives_hi or [],
            is_unlocked=is_unlocked,
            status="approved" if current_user.role == "admin" and prog.status == "locked" else prog.status,
            quiz_passed=prog.quiz_passed,
            assignment_submitted=prog.assignment_submitted,
            assignment_approved=prog.assignment_approved,
            completed_subchapters=completed_count,
            total_subchapters=len(ch.subchapters),
            subchapters=subs_summaries
        ))
        
    if missing_progress:
        db.commit()
    return result


@router.get("/{chapter_id}", response_model=ChapterDetail)
def get_chapter_detail(chapter_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id, Chapter.is_active == True).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
        
    prog = get_or_create_chapter_progress(current_user.id, chapter.id, chapter.chapter_number, db)
    
    # Backend security check: Chapter must not be locked for non-admin students
    if current_user.role != "admin" and prog.status == "locked":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Chapter {chapter.chapter_number} is locked. You must complete preceding chapters, quizzes (>=70%), and receive assignment approval first."
        )
        
    completed_subs = set(
        p.subchapter_id for p in db.query(SubchapterProgress).filter(
            SubchapterProgress.user_id == current_user.id,
            SubchapterProgress.is_completed == True
        ).all()
    )
    
    subs_full = []
    subs_summaries = []
    for s in chapter.subchapters:
        is_done = s.id in completed_subs
        subs_summaries.append(SubchapterSummary(
            id=s.id,
            subchapter_number=s.subchapter_number,
            title=s.title,
            title_hi=s.title_hi,
            order_index=s.order_index,
            is_completed=is_done
        ))
        subs_full.append(SubchapterDetail(
            id=s.id,
            chapter_id=chapter.id,
            subchapter_number=s.subchapter_number,
            title=s.title,
            title_hi=s.title_hi,
            content=s.content,
            content_hi=s.content_hi,
            important_concepts=s.important_concepts or [],
            important_concepts_hi=s.important_concepts_hi or [],
            diagram_type=s.diagram_type,
            diagram_data=s.diagram_data,
            order_index=s.order_index,
            is_completed=is_done
        ))
        
    completed_count = sum(1 for s in subs_summaries if s.is_completed)
    
    return ChapterDetail(
        id=chapter.id,
        chapter_number=chapter.chapter_number,
        title=chapter.title,
        title_hi=chapter.title_hi,
        description=chapter.description,
        description_hi=chapter.description_hi,
        learning_objectives=chapter.learning_objectives or [],
        learning_objectives_hi=chapter.learning_objectives_hi or [],
        summary=chapter.summary,
        summary_hi=chapter.summary_hi,
        is_unlocked=True,
        status=prog.status,
        quiz_passed=prog.quiz_passed,
        assignment_submitted=prog.assignment_submitted,
        assignment_approved=prog.assignment_approved,
        completed_subchapters=completed_count,
        total_subchapters=len(chapter.subchapters),
        subchapters=subs_summaries,
        subchapters_full=subs_full,
        has_quiz=(chapter.quiz is not None),
        has_assignment=(chapter.assignment is not None)
    )


@router.post("/subchapter/{subchapter_id}/complete")
def complete_subchapter(subchapter_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sub = db.query(Subchapter).filter(Subchapter.id == subchapter_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subchapter not found")
        
    prog = get_or_create_chapter_progress(current_user.id, sub.chapter_id, sub.chapter.chapter_number, db)
    if current_user.role != "admin" and prog.status == "locked":
        raise HTTPException(status_code=403, detail="Chapter is locked")
        
    sub_prog = db.query(SubchapterProgress).filter(
        SubchapterProgress.user_id == current_user.id,
        SubchapterProgress.subchapter_id == subchapter_id
    ).first()
    
    if not sub_prog:
        sub_prog = SubchapterProgress(
            user_id=current_user.id,
            subchapter_id=subchapter_id,
            is_completed=True,
            completed_at=datetime.datetime.utcnow()
        )
        db.add(sub_prog)
        # Award 20 XP for completing a subchapter
        if current_user.profile:
            current_user.profile.xp += 20
    else:
        sub_prog.is_completed = True
        sub_prog.completed_at = datetime.datetime.utcnow()
        
    # Check if all subchapters in this chapter are now complete
    all_chapter_subs = db.query(Subchapter).filter(Subchapter.chapter_id == sub.chapter_id).all()
    completed_sub_ids = set(
        p.subchapter_id for p in db.query(SubchapterProgress).filter(
            SubchapterProgress.user_id == current_user.id,
            SubchapterProgress.is_completed == True
        ).all()
    )
    
    all_done = all(s.id in completed_sub_ids or s.id == subchapter_id for s in all_chapter_subs)
    
    # If all subchapters complete and quiz hasn't been passed yet, set status to quiz_pending
    if all_done and not prog.quiz_passed and prog.status in ["locked", "in_progress"]:
        prog.status = "quiz_pending"
        
    db.commit()
    
    return {
        "success": True,
        "subchapter_id": subchapter_id,
        "is_completed": True,
        "all_subchapters_completed": all_done,
        "chapter_status": prog.status
    }
