# QuantNexus: Personalized Quantum Computing Learning Platform

**QuantNexus** is an educational platform for learning quantum computing—from mathematical principles in Hilbert space through unitary gates, entanglement, and interactive circuit simulation.

---

## 🌟 Key Highlights & Architecture

- **20 Structured Chapters & Curriculum**: From *Introduction to Quantum Computing* to *Quantum Teleportation*, *Grover's Search*, *Shor's Algorithm*, and *Post-Quantum Cryptography*.
- **Strict Chapter Progression System**:
  1. Complete chapter subchapters and educational modules.
  2. Attempt dynamic chapter quiz with a **mandatory 70% passing threshold**.
  3. Unlock and submit the mandatory laboratory assignment (supports PDF, DOCX, PNG, JPG, ZIP).
  4. Instructor reviews, grades, and approves assignment in Admin Dashboard.
  5. The next chapter automatically unlocks for the student.
- **Interactive Quantum Lab**:
  - **Circuit Builder**: Multi-qubit workspace (1 to 5 qubits) with draggable/clickable gates ($X, Y, Z, H, S, T, \text{CNOT}, \text{SWAP}, \text{Measurement}$).
  - **Code Editor**: A restricted Python-like circuit command subset and OpenQASM 2.0 gate subset, simulated by the backend statevector engine.
  - **Telemetry & Visualization**: Live statevector amplitudes ($|\alpha|, \text{phase}, \text{probability}$), measurement probability histogram, and reduced density matrix Bloch sphere vectors ($\langle X \rangle, \langle Y \rangle, \langle Z \rangle, \theta, \phi$).
  - **6 Prebuilt Experiments**: Single Qubit, Hadamard Superposition, Entanglement, Bell State, Quantum Teleportation, and Grover's Search Algorithm.
- **Bilingual Interface**: Native English and हिन्दी (Hindi) language switcher.
- **Theme Support**: Polished Light and Dark modes.
- **Gamification Engine**: Experience Points (XP), daily streaks, progress levels, and achievement badges (*Quantum Beginner*, *Qubit Explorer*, *Gate Master*, *Circuit Builder*, *Algorithm Explorer*).
- **Administrator Management Suite**:
  - Student directory, search, progress inspection, and quiz performance.
  - Curriculum chapter and subchapter creation and management.
  - Assignment submission portal with file download, one-click approvals, and feedback delivery.
  - Platform analytics with funnel graphs and score distributions.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts |
| **Backend** | Python FastAPI, Uvicorn, RESTful Endpoints, JWT (python-jose), PBKDF2 Password Hashing |
| **Database** | SQLAlchemy 2.0 ORM, SQLite (local zero-config) / PostgreSQL (production configurable via env) |
| **Quantum Engine** | NumPy statevector and unitary simulator, restricted OpenQASM 2.0 parser |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.10+ (tested with Python 3.14)
- Node.js 18+ & npm

### 2. Backend Setup & Seeding

```bash
# 1. Navigate to backend directory
cd backend

# 2. (Optional) Create virtual environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Seed the database with 20 chapters, quizzes, assignments & sample accounts
python -m app.seed

# 5. Launch FastAPI server (Runs on http://127.0.0.1:8000)
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Interactive API documentation will be available at: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 3. Frontend Setup

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install npm dependencies
npm install

# 3. Start development server (Runs on http://localhost:3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.

### 4. Deploy the demo backend to Render

1. Connect this GitHub repository to Render and create a Blueprint from `render.yaml`.
2. Deploy the `quantnexus-api` web service and copy its public URL. Verify it by opening `<backend-url>/health`.
3. In the Vercel project settings, add `NEXT_PUBLIC_API_URL` with the backend URL (no trailing slash), then redeploy the frontend.

The backend allows the production Vercel domain and this project's Vercel deployment URLs. If the Vercel project or team slug changes, update the CORS settings in `backend/app/config.py`.

The Render Blueprint uses a free instance with local SQLite and uploads. This is suitable for a demo only: its filesystem is ephemeral, so user data and uploads may be lost when the service is replaced. Free instances can also spin down between requests. Use persistent database and file storage for production data.

---

## 🔐 Pre-Seeded Local Accounts

For instant testing and evaluation, the database includes two pre-configured accounts:

| Role | Email Address | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Student** | `student@quantnexus.com` | `Student@2026` | Chapter progression, quizzes, assignment uploads, Quantum Lab, XP tracking |
| **Administrator** | `admin@quantnexus.com` | `Admin@QuantNexus2026!` | Full platform administration, student metrics, assignment reviews & chapter unlocking |

*(Both accounts can be loaded with one click from the login screen).*

---

## 🧪 Comprehensive Learning Journey Walkthrough

### Student Workflow:
1. Log in with `student@quantnexus.com` / `Student@2026`.
2. View personalized metrics: Streak, Level, Total Learning Time, and Recommended Next Lesson.
3. Open **Chapter 1: Introduction to Quantum Computing**. Read subchapters and inspect the interactive Bloch sphere diagram.
4. Click **Mark as Completed** on subchapters to set chapter status to `quiz_pending`.
5. Click **Take Chapter Quiz**. Answer the multiple-choice questions within the timer.
6. Submit quiz: If score $\ge 70\%$, the assignment unlocks and XP is awarded. If $< 70\%$, review feedback and retake.
7. Click **View Assignment**: Upload a solution document (`.pdf`, `.docx`, `.png`, `.jpg`, `.zip`). The chapter status updates to `submitted`.
8. Experiment with supported circuits and algorithms in the **Quantum Lab**. Python code runs through a restricted circuit-command interpreter; it does not execute arbitrary Python or use Qiskit.

### Administrator Workflow:
1. Log in with `admin@quantnexus.com` / `Admin@QuantNexus2026!`.
2. Navigate to `/admin`.
3. Switch to **Assignment Reviews** tab to view the pending student submission.
4. Download the student's file and write instructor feedback.
5. Click **Approve & Unlock Next Chapter**.
6. Switch back to the student account: Chapter 2 (*Classical Computing vs Quantum Computing*) is now unlocked!
