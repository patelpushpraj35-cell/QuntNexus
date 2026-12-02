import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import Base, SessionLocal, engine
from app.models import User, Chapter, Subchapter, ChapterProgress, Quiz, Assignment
from app.routes import auth_routes, chapter_routes, quiz_routes, admin_routes, quantum_lab_routes
from app.schemas import UserLogin, QuizSubmitRequest, QuizAnswerSubmission, AssignmentReviewRequest, CircuitRunRequest, CodeRunRequest
from app.quantum.simulator import run_circuit_simulation, execute_python_quantum_code
from app.seed import seed_database

def test_platform_direct():
    print("=== QUANTNEXUS COMPREHENSIVE DIRECT VERIFICATION ===")
    Base.metadata.create_all(bind=engine)
    check_db = SessionLocal()
    try:
        needs_seed = not check_db.query(Chapter).count()
    finally:
        check_db.close()
    if needs_seed:
        seed_database()
    db = SessionLocal()

    try:
        # 1. Verify Seeded Chapters
        chapters = db.query(Chapter).order_by(Chapter.chapter_number.asc()).all()
        assert len(chapters) == 20, f"Expected 20 chapters, got {len(chapters)}"
        print(f"[PASS] 1. Curriculum Integrity: Exactly {len(chapters)} chapters loaded in database.")

        # 2. Verify Default Users & Authentication
        student_user = db.query(User).filter(User.email == "student@quantnexus.com").first()
        admin_user = db.query(User).filter(User.email == "admin@quantnexus.com").first()
        assert student_user is not None and student_user.role == "student"
        assert admin_user is not None and admin_user.role == "admin"

        # Test login function
        student_login_res = auth_routes.login(UserLogin(email="student@quantnexus.com", password="Student@2026"), db)
        assert student_login_res["role"] == "student"
        assert student_login_res["access_token"] is not None
        print("[PASS] 2. Student Authentication: Login verified, valid JWT token generated.")

        admin_login_res = auth_routes.login(UserLogin(email="admin@quantnexus.com", password="Admin@QuantNexus2026!"), db)
        assert admin_login_res["role"] == "admin"
        print("[PASS] 3. Administrator Authentication: Role verified as 'admin'.")

        # 3. Test Chapter 1 Progression & Locked Chapter 2
        overview = chapter_routes.get_all_chapters(current_user=student_user, db=db)
        assert overview[0].is_unlocked is True, "Chapter 1 must be unlocked for student"
        assert overview[1].is_unlocked is False, "Chapter 2 must be locked initially"
        print("[PASS] 4. Progression Logic: Chapter 1 is unlocked, Chapter 2 is locked.")

        # 4. Verify Chapter 2 throws 403 Forbidden
        try:
            chapter_routes.get_chapter_detail(chapter_id=chapters[1].id, current_user=student_user, db=db)
            assert False, "Should have raised HTTPException 403"
        except Exception as e:
            assert "locked" in str(e).lower() or getattr(e, "status_code", None) == 403
            print("[PASS] 5. Security & Access Control: Direct access to locked Chapter 2 denied (403).")

        # 5. Complete Subchapter 1.1
        sub1 = chapters[0].subchapters[0]
        complete_res = chapter_routes.complete_subchapter(subchapter_id=sub1.id, current_user=student_user, db=db)
        assert complete_res["is_completed"] is True
        print(f"[PASS] 6. LMS Module Tracking: Subchapter {sub1.subchapter_number} marked completed.")

        # 6. Test Quiz Submission (Enforcing 70% passing rule)
        quiz = chapters[0].quiz
        quiz_submit_payload = QuizSubmitRequest(
            quiz_id=quiz.id,
            time_spent_seconds=42,
            answers=[
                QuizAnswerSubmission(question_id=q.id, selected_option=q.correct_option)
                for q in quiz.questions
            ]
        )
        quiz_result = quiz_routes.submit_quiz(submission=quiz_submit_payload, current_user=student_user, db=db)
        assert quiz_result.passed is True
        assert quiz_result.score_percentage >= 70.0
        print(f"[PASS] 7. Dynamic Quiz Assessment: Passed with {quiz_result.score_percentage}% score (Threshold: 70%).")

        # 7. Test Assignment Review & Next Chapter Unlocking
        prog_ch1 = db.query(ChapterProgress).filter(
            ChapterProgress.user_id == student_user.id,
            ChapterProgress.chapter_id == chapters[0].id
        ).first()
        prog_ch1.assignment_submitted = True
        prog_ch1.status = "submitted"
        db.commit()

        # Create a submission entry
        from app.models import AssignmentSubmission
        submission = AssignmentSubmission(
            assignment_id=chapters[0].assignment.id,
            user_id=student_user.id,
            file_path="uploads/demo_report.pdf",
            file_name="demo_report.pdf",
            file_size=1024,
            status="submitted"
        )
        db.add(submission)
        db.commit()
        db.refresh(submission)

        # Admin approves assignment
        review_req = AssignmentReviewRequest(
            submission_id=submission.id,
            status="approved",
            admin_feedback="Superb analysis of quantum paradigm shifts. Approved!"
        )
        review_res = admin_routes.review_assignment(req=review_req, admin_user=admin_user, db=db)
        assert review_res["success"] is True

        # Check that Chapter 2 is NOW UNLOCKED!
        overview_after = chapter_routes.get_all_chapters(current_user=student_user, db=db)
        ch2_after = next(c for c in overview_after if c.chapter_number == 2)
        assert ch2_after.is_unlocked is True, "Chapter 2 must now be unlocked after instructor approval!"
        print("[PASS] 8. Chapter Progression Unlocking: Instructor approved assignment -> Chapter 2 is unlocked!")

        # 8. Test Quantum Simulator: Bell State
        sim_res = run_circuit_simulation(num_qubits=2, gates=[
            {"type": "H", "target": 0, "step": 0},
            {"type": "CNOT", "control": 0, "target": 1, "step": 1}
        ])
        assert sim_res["success"] is True
        assert sim_res["probabilities"]["00"] == 0.5
        assert sim_res["probabilities"]["11"] == 0.5
        print(f"[PASS] 9. Quantum Lab Simulation: Entangled Bell State generated (|00>=50%, |11>=50%).")

        # 9. Test Python Code Sandbox Execution
        py_res = execute_python_quantum_code(
            "qc = QuantumCircuit(2)\nqc.h(0)\nqc.cx(0, 1)\nqc.draw()\nprint('Entanglement verified')"
        )
        assert py_res["success"] is True
        assert "Entanglement verified" in py_res["output_log"]
        print("[PASS] 10. Quantum Code Sandbox: Python execution succeeded with ASCII circuit generation.")

        # 10. Test Admin Analytics
        analytics = admin_routes.get_admin_analytics(admin_user=admin_user, db=db)
        assert analytics.total_students >= 1
        print(f"[PASS] 11. Admin Platform Analytics: Active tracking of {analytics.total_students} students.")

        print("\nALL 11 CORE BUSINESS LOGIC AND SIMULATION CHECKS PASSED.")

    finally:
        db.close()

if __name__ == "__main__":
    test_platform_direct()
