from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import datetime

from app.database import get_db
from app.models import (
    User, Chapter, Quiz, QuizQuestion, QuizAttempt, QuizAttemptAnswer, ChapterProgress
)
from app.schemas import (
    QuizStartResponse, QuizQuestionOut, QuizSubmitRequest, QuizResultResponse, QuizAnswerReview
)
from app.auth import get_current_user
from app.services.progression_service import complete_chapter_if_ready

router = APIRouter(prefix="/api/quizzes", tags=["Quizzes"])

@router.get("/chapter/{chapter_id}", response_model=QuizStartResponse)
def get_quiz_for_chapter(
    chapter_id: int,
    include_latest: bool = True,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    if not chapter:
        raise HTTPException(status_code=404, detail="Chapter not found")
        
    prog = db.query(ChapterProgress).filter(
        ChapterProgress.user_id == current_user.id,
        ChapterProgress.chapter_id == chapter_id
    ).first()
    
    if current_user.role != "admin":
        if not prog or prog.status == "locked":
            raise HTTPException(
                status_code=403,
                detail=f"Quiz locked. You must complete the learning content for Chapter {chapter.chapter_number} first."
            )
            
    quiz = db.query(Quiz).filter(Quiz.chapter_id == chapter_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="No quiz available for this chapter")
        
    questions_out = []
    for q in quiz.questions:
        questions_out.append(QuizQuestionOut(
            id=q.id,
            question_text=q.question_text,
            question_text_hi=q.question_text_hi,
            option_a=q.option_a,
            option_b=q.option_b,
            option_c=q.option_c,
            option_d=q.option_d,
            option_a_hi=q.option_a_hi,
            option_b_hi=q.option_b_hi,
            option_c_hi=q.option_c_hi,
            option_d_hi=q.option_d_hi,
            order_index=q.order_index
        ))
        
    latest_attempt = None
    if include_latest:
        attempt = db.query(QuizAttempt).filter(
            QuizAttempt.user_id == current_user.id,
            QuizAttempt.quiz_id == quiz.id,
        ).order_by(QuizAttempt.created_at.desc()).first()
        if attempt:
            answer_reviews = []
            question_map = {q.id: q for q in quiz.questions}
            for attempt_answer in attempt.answers:
                q = question_map.get(attempt_answer.question_id)
                if q:
                    answer_reviews.append(QuizAnswerReview(
                        question_id=q.id,
                        question_text=q.question_text,
                        question_text_hi=q.question_text_hi,
                        selected_option=attempt_answer.selected_option,
                        correct_option=q.correct_option,
                        is_correct=attempt_answer.is_correct,
                        explanation=q.explanation,
                        explanation_hi=q.explanation_hi,
                    ))

            chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
            next_chapter = db.query(Chapter).filter(
                Chapter.chapter_number == chapter.chapter_number + 1
            ).first() if chapter else None
            latest_attempt = QuizResultResponse(
                attempt_id=attempt.id,
                quiz_id=quiz.id,
                chapter_id=chapter_id,
                score_percentage=attempt.score_percentage,
                total_questions=attempt.total_questions,
                correct_answers=attempt.correct_answers,
                passed=attempt.passed,
                passing_score_percentage=quiz.passing_score_percentage,
                xp_earned=0,
                answers_review=answer_reviews,
                next_chapter_status=prog.status,
                next_chapter_id=next_chapter.id if attempt.passed and prog.assignment_approved and next_chapter else None,
            )

    return QuizStartResponse(
        quiz_id=quiz.id,
        chapter_id=chapter_id,
        title=quiz.title,
        title_hi=quiz.title_hi,
        time_limit_minutes=quiz.time_limit_minutes,
        passing_score_percentage=quiz.passing_score_percentage,
        total_questions=len(questions_out),
        questions=questions_out,
        latest_attempt=latest_attempt,
    )


@router.post("/submit", response_model=QuizResultResponse)
def submit_quiz(submission: QuizSubmitRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter(Quiz.id == submission.quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
        
    chapter_id = quiz.chapter_id
    prog = db.query(ChapterProgress).filter(
        ChapterProgress.user_id == current_user.id,
        ChapterProgress.chapter_id == chapter_id
    ).first()
    
    if not prog:
        prog = ChapterProgress(
            user_id=current_user.id,
            chapter_id=chapter_id,
            status="in_progress",
            quiz_passed=False
        )
        db.add(prog)
        db.commit()
        db.refresh(prog)
        
    # Evaluate answers
    question_map = {q.id: q for q in quiz.questions}
    total_q = len(quiz.questions)
    correct_count = 0
    answer_reviews = []
    attempt_answers_to_save = []
    
    submitted_answers_map = {ans.question_id: ans.selected_option.upper() for ans in submission.answers}
    
    for q_id, q in question_map.items():
        selected = submitted_answers_map.get(q_id, "")
        is_corr = (selected == q.correct_option.upper())
        if is_corr:
            correct_count += 1
            
        answer_reviews.append(QuizAnswerReview(
            question_id=q.id,
            question_text=q.question_text,
            question_text_hi=q.question_text_hi,
            selected_option=selected,
            correct_option=q.correct_option,
            is_correct=is_corr,
            explanation=q.explanation,
            explanation_hi=q.explanation_hi
        ))
        
        attempt_answers_to_save.append({
            "question_id": q.id,
            "selected_option": selected,
            "is_correct": is_corr
        })
        
    score_pct = round((correct_count / max(1, total_q)) * 100.0, 1)
    passed = score_pct >= quiz.passing_score_percentage
    
    # Save Attempt
    attempt = QuizAttempt(
        user_id=current_user.id,
        quiz_id=quiz.id,
        score_percentage=score_pct,
        total_questions=total_q,
        correct_answers=correct_count,
        passed=passed,
        time_spent_seconds=submission.time_spent_seconds
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    
    for item in attempt_answers_to_save:
        db.add(QuizAttemptAnswer(
            attempt_id=attempt.id,
            question_id=item["question_id"],
            selected_option=item["selected_option"],
            is_correct=item["is_correct"]
        ))
        
    xp_earned = 0
    if passed:
        first_pass = not prog.quiz_passed
        prog.quiz_passed = True
        if prog.assignment_approved:
            chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
            if chapter:
                complete_chapter_if_ready(db, prog, chapter)
        else:
            prog.status = "assignment_pending"
        if first_pass:
            xp_earned = 100
            if current_user.profile:
                current_user.profile.xp += xp_earned
    else:
        if not prog.quiz_passed:
            prog.status = "quiz_failed"
        
    db.commit()

    chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first()
    next_chapter = db.query(Chapter).filter(
        Chapter.chapter_number == chapter.chapter_number + 1
    ).first() if chapter else None

    return QuizResultResponse(
        attempt_id=attempt.id,
        quiz_id=quiz.id,
        chapter_id=chapter_id,
        score_percentage=score_pct,
        total_questions=total_q,
        correct_answers=correct_count,
        passed=passed,
        passing_score_percentage=quiz.passing_score_percentage,
        xp_earned=xp_earned,
        answers_review=answer_reviews,
        next_chapter_status=prog.status,
        next_chapter_id=next_chapter.id if passed and prog.assignment_approved and next_chapter else None,
    )


@router.get("/history")
def get_quiz_history(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id
    ).order_by(QuizAttempt.created_at.desc()).all()
    
    res = []
    for a in attempts:
        res.append({
            "attempt_id": a.id,
            "quiz_id": a.quiz_id,
            "chapter_id": a.quiz.chapter_id if a.quiz else None,
            "chapter_title": a.quiz.chapter.title if a.quiz and a.quiz.chapter else "",
            "chapter_number": a.quiz.chapter.chapter_number if a.quiz and a.quiz.chapter else 0,
            "score_percentage": a.score_percentage,
            "total_questions": a.total_questions,
            "correct_answers": a.correct_answers,
            "passed": a.passed,
            "time_spent_seconds": a.time_spent_seconds,
            "created_at": a.created_at
        })
    return res
