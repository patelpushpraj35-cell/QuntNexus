import sys
import os
import io
from unittest.mock import patch

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app
from app.services.gemini_service import GeminiConfigurationError

def test_everything():
    print("Initializing TestClient...", flush=True)
    with TestClient(app) as client:
        print("Checking /health...", flush=True)
        res = client.get("/health")
        assert res.status_code == 200
        print("Health check OK:", res.json(), flush=True)

        print("Testing Student Login...", flush=True)
        login_res = client.post("/api/auth/login", json={
            "email": "student@quantnexus.com",
            "password": "Student@2026"
        })
        assert login_res.status_code == 200, f"Login failed: {login_res.text}"
        token = login_res.json()["access_token"]
        student_headers = {"Authorization": f"Bearer {token}"}
        print("Student logged in successfully.", flush=True)
        initial_dashboard = client.get("/api/student/dashboard", headers=student_headers).json()
        assert all(badge["badge_key"] != "quantum_beginner" for badge in initial_dashboard["badges"])

        no_slash_chapters = client.get("/api/chapters", headers=student_headers)
        assert no_slash_chapters.status_code == 200
        assert len(no_slash_chapters.json()) == 20

        print("Testing Admin Login...", flush=True)
        admin_res = client.post("/api/auth/login", json={
            "email": "admin@quantnexus.com",
            "password": "Admin@QuantNexus2026!"
        })
        assert admin_res.status_code == 200
        admin_token = admin_res.json()["access_token"]
        admin_headers = {"Authorization": f"Bearer {admin_token}"}
        print("Admin logged in successfully.", flush=True)

        print("Fetching Chapters list...", flush=True)
        ch_res = client.get("/api/chapters/", headers=student_headers)
        assert ch_res.status_code == 200
        chapters = ch_res.json()
        assert len(chapters) == 20
        print(f"Verified {len(chapters)} chapters in curriculum.", flush=True)

        ch1 = chapters[0]
        ch2 = chapters[1]
        assert ch1["is_unlocked"] is True
        assert ch2["is_unlocked"] is False
        print("Chapter 1 is unlocked, Chapter 2 is locked.", flush=True)

        print("Verifying Chapter 2 403 Forbidden lock enforcement...", flush=True)
        ch2_res = client.get(f"/api/chapters/{ch2['id']}", headers=student_headers)
        assert ch2_res.status_code == 403
        print("Chapter 2 access correctly denied (HTTP 403).", flush=True)

        print("Testing Subchapter 1 completion...", flush=True)
        ch1_detail = client.get(f"/api/chapters/{ch1['id']}", headers=student_headers).json()
        sub1_id = ch1_detail["subchapters_full"][0]["id"]
        comp_res = client.post(f"/api/chapters/subchapter/{sub1_id}/complete", headers=student_headers)
        assert comp_res.status_code == 200
        print("Subchapter marked completed.", flush=True)

        assign_data = client.get(
            f"/api/assignments/chapter/{ch1['id']}", headers=student_headers
        ).json()
        blocked_upload = client.post(
            f"/api/assignments/upload/{assign_data['id']}",
            files={"file": ("report.pdf", io.BytesIO(b"%PDF-1.4"), "application/pdf")},
            headers=student_headers
        )
        assert blocked_upload.status_code == 403

        print("Testing Quiz Submission (100% Score)...", flush=True)
        quiz_data = client.get(f"/api/quizzes/chapter/{ch1['id']}", headers=student_headers).json()
        answers = []
        for q in quiz_data["questions"]:
            if "Feynman" in q["question_text"]:
                answers.append({"question_id": q["id"], "selected_option": "B"})
            elif "tunneling" in q["question_text"] or "scales" in q["question_text"]:
                answers.append({"question_id": q["id"], "selected_option": "B"})
            elif "NOT an anticipated" in q["question_text"]:
                answers.append({"question_id": q["id"], "selected_option": "C"})
            else:
                answers.append({"question_id": q["id"], "selected_option": "A"})
        
        quiz_res = client.post("/api/quizzes/submit", json={
            "quiz_id": quiz_data["quiz_id"],
            "time_spent_seconds": 45,
            "answers": answers
        }, headers=student_headers)
        assert quiz_res.status_code == 200
        q_result = quiz_res.json()
        assert q_result["passed"] is True
        assert q_result["score_percentage"] >= 70.0
        assert q_result["xp_earned"] == 100
        print(f"Quiz passed with score: {q_result['score_percentage']}% (Threshold: 70%).", flush=True)

        repeat_quiz_res = client.post("/api/quizzes/submit", json={
            "quiz_id": quiz_data["quiz_id"],
            "time_spent_seconds": 45,
            "answers": answers
        }, headers=student_headers)
        assert repeat_quiz_res.status_code == 200
        assert repeat_quiz_res.json()["xp_earned"] == 0

        print("Testing Assignment Upload...", flush=True)
        file_bytes = io.BytesIO(b"%PDF-1.4 QuantNexus Laboratory Report")
        up_res = client.post(
            f"/api/assignments/upload/{assign_data['id']}",
            files={"file": ("report.pdf", file_bytes, "application/pdf")},
            data={"submission_notes": "Quantum report analysis"},
            headers=student_headers
        )
        assert up_res.status_code == 200, f"Upload error: {up_res.text}"
        sub_id = up_res.json()["submission_id"]
        print(f"Assignment uploaded successfully (ID #{sub_id}).", flush=True)

        print("Admin reviewing assignment -> approving...", flush=True)
        review_res = client.post("/api/admin/assignments/review", json={
            "submission_id": sub_id,
            "status": "approved",
            "admin_feedback": "Approved. Excellent work!"
        }, headers=admin_headers)
        assert review_res.status_code == 200
        print("Assignment approved.", flush=True)

        print("Verifying Chapter 2 is unlocked now...", flush=True)
        ch_after = client.get("/api/chapters/", headers=student_headers).json()
        assert ch_after[1]["is_unlocked"] is True
        completed_dashboard = client.get("/api/student/dashboard", headers=student_headers).json()
        assert any(
            badge["badge_key"] == "quantum_beginner"
            for badge in completed_dashboard["badges"]
        )
        print("Chapter 2 unlocked!", flush=True)

        print("Testing Quantum Lab Simulator on Bell State...", flush=True)
        sim_res = client.post("/api/quantum-lab/run-circuit", json={
            "num_qubits": 2,
            "gates": [
                {"type": "H", "target": 0, "step": 0},
                {"type": "CNOT", "control": 0, "target": 1, "step": 1}
            ],
            "shots": 1024
        }, headers=student_headers)
        assert sim_res.status_code == 200
        sim_data = sim_res.json()
        assert sim_data["probabilities"]["00"] > 0.4 and sim_data["probabilities"]["11"] > 0.4
        print("Bell state quantum simulation verified:", sim_data["probabilities"], flush=True)

        print("Testing Python Quantum Code Execution...", flush=True)
        code_res = client.post("/api/quantum-lab/run-code", json={
            "language": "python",
            "code": "qc = QuantumCircuit(1)\nqc.h(0)\nprint('Hadamard simulated')\nqc.draw()\n",
            "shots": 1024
        }, headers=student_headers)
        assert code_res.status_code == 200
        assert "Hadamard simulated" in code_res.json()["output_log"]
        print("Python quantum execution verified.", flush=True)

        unsafe_code_res = client.post("/api/quantum-lab/run-code", json={
            "language": "python",
            "code": "while True:\n    pass",
            "shots": 1024
        }, headers=student_headers)
        assert unsafe_code_res.status_code == 400

        async def fake_gemini_response(*args, **kwargs):
            return "A quantum state can be in a superposition."

        with patch("app.routes.tutor_routes.GeminiService.generate", new=fake_gemini_response):
            tutor_res = client.post("/api/tutor/chat", json={
                "message": "Explain superposition",
                "context": {"learning_level": "beginner", "language": "en"}
            }, headers=student_headers)
        assert tutor_res.status_code == 200
        conversation_id = tutor_res.json()["conversation_id"]
        delete_res = client.delete(
            f"/api/tutor/conversations/{conversation_id}",
            headers=student_headers
        )
        assert delete_res.status_code == 200
        assert delete_res.json()["success"] is True
        remaining_ids = {
            item["id"] for item in client.get(
                "/api/tutor/conversations", headers=student_headers
            ).json()
        }
        assert conversation_id not in remaining_ids

        async def missing_gemini_key(*args, **kwargs):
            raise GeminiConfigurationError("GEMINI_API_KEY is not configured.")

        with patch("app.routes.tutor_routes.GeminiService.generate", new=missing_gemini_key):
            tutor_error_res = client.post("/api/tutor/chat", json={
                "message": "Explain entanglement",
                "context": {"learning_level": "beginner", "language": "en"}
            }, headers=student_headers)
        assert tutor_error_res.status_code == 503
        assert client.get("/api/tutor/conversations", headers=student_headers).json() == []

        print("Testing Student Dashboard...", flush=True)
        dash_res = client.get("/api/student/dashboard", headers=student_headers)
        assert dash_res.status_code == 200
        print("Student dashboard data verified:", dash_res.json()["full_name"], flush=True)

        print("Testing Admin Analytics...", flush=True)
        analytics_res = client.get("/api/admin/analytics", headers=admin_headers)
        assert analytics_res.status_code == 200
        print("Admin analytics data verified. Total students:", analytics_res.json()["total_students"], flush=True)

        print("\nALL TESTS PASSED SUCCESSFULLY.")

if __name__ == "__main__":
    test_everything()
