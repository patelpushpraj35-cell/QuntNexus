from pydantic import BaseModel, Field
from typing import Optional, List, Any, Dict, Literal
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    email: str
    phone_number: Optional[str] = None
    password: str = Field(..., min_length=6)
    confirm_password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int
    full_name: str
    email: str

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    bio: Optional[str] = None
    preferred_language: Optional[str] = None
    preferred_theme: Optional[str] = None

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone_number: Optional[str]
    role: str
    is_active: bool
    created_at: datetime
    xp: Optional[int] = 0
    streak_count: Optional[int] = 1
    current_level: Optional[int] = 1
    bio: Optional[str] = None
    preferred_language: Optional[str] = "en"
    preferred_theme: Optional[str] = "dark"

    class Config:
        from_attributes = True

# --- Chapter & Subchapter Schemas ---
class SubchapterSummary(BaseModel):
    id: int
    subchapter_number: str
    title: str
    title_hi: Optional[str]
    order_index: int
    is_completed: bool = False

    class Config:
        from_attributes = True

class SubchapterDetail(BaseModel):
    id: int
    chapter_id: int
    subchapter_number: str
    title: str
    title_hi: Optional[str]
    content: str
    content_hi: Optional[str]
    important_concepts: List[str] = []
    important_concepts_hi: List[str] = []
    diagram_type: Optional[str]
    diagram_data: Optional[Dict[str, Any]]
    order_index: int
    is_completed: bool = False

    class Config:
        from_attributes = True

class ChapterOverview(BaseModel):
    id: int
    chapter_number: int
    title: str
    title_hi: Optional[str]
    description: str
    description_hi: Optional[str]
    learning_objectives: List[str] = []
    learning_objectives_hi: List[str] = []
    is_unlocked: bool = False
    status: str = "locked"  # locked, in_progress, quiz_pending, quiz_failed, quiz_passed, assignment_pending, submitted, approved, completed
    quiz_passed: bool = False
    assignment_submitted: bool = False
    assignment_approved: bool = False
    completed_subchapters: int = 0
    total_subchapters: int = 0
    subchapters: List[SubchapterSummary] = []

    class Config:
        from_attributes = True

class ChapterDetail(ChapterOverview):
    summary: Optional[str]
    summary_hi: Optional[str]
    subchapters_full: List[SubchapterDetail] = []
    has_quiz: bool = True
    has_assignment: bool = True

# --- Quiz Schemas ---
class QuizQuestionOut(BaseModel):
    id: int
    question_text: str
    question_text_hi: Optional[str]
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    option_a_hi: Optional[str]
    option_b_hi: Optional[str]
    option_c_hi: Optional[str]
    option_d_hi: Optional[str]
    order_index: int
    # Note: correct_option and explanation are deliberately omitted before submission

class QuizQuestionAdmin(QuizQuestionOut):
    correct_option: str
    explanation: Optional[str]
    explanation_hi: Optional[str]

class QuizAnswerSubmission(BaseModel):
    question_id: int
    selected_option: str  # 'A', 'B', 'C', 'D'

class QuizSubmitRequest(BaseModel):
    quiz_id: int
    time_spent_seconds: int
    answers: List[QuizAnswerSubmission]

class QuizAnswerReview(BaseModel):
    question_id: int
    question_text: str
    question_text_hi: Optional[str]
    selected_option: str
    correct_option: str
    is_correct: bool
    explanation: Optional[str]
    explanation_hi: Optional[str]

class QuizResultResponse(BaseModel):
    attempt_id: int
    quiz_id: int
    chapter_id: int
    score_percentage: float
    total_questions: int
    correct_answers: int
    passed: bool
    passing_score_percentage: float
    xp_earned: int
    answers_review: List[QuizAnswerReview]
    next_chapter_status: str
    next_chapter_id: Optional[int] = None

class QuizStartResponse(BaseModel):
    quiz_id: int
    chapter_id: int
    title: str
    title_hi: Optional[str]
    time_limit_minutes: int
    passing_score_percentage: float
    total_questions: int
    questions: List[QuizQuestionOut]
    latest_attempt: Optional[QuizResultResponse] = None

# --- Assignment Schemas ---
class AssignmentDetail(BaseModel):
    id: int
    chapter_id: int
    title: str
    title_hi: Optional[str]
    description: str
    description_hi: Optional[str]
    instructions: str
    instructions_hi: Optional[str]
    max_score: int
    user_submission: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

class AssignmentSubmissionOut(BaseModel):
    id: int
    assignment_id: int
    user_id: int
    student_name: Optional[str]
    student_email: Optional[str]
    chapter_number: Optional[int]
    chapter_title: Optional[str]
    file_name: str
    file_size: int
    file_type: Optional[str]
    submission_notes: Optional[str]
    status: str
    admin_feedback: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AssignmentReviewRequest(BaseModel):
    submission_id: int
    status: str  # 'approved' or 'rejected'
    admin_feedback: Optional[str] = None

# --- Quantum Lab Schemas ---
class GateItem(BaseModel):
    type: str = Field(..., min_length=1, max_length=10)
    target: int = Field(..., ge=0, le=4)
    control: Optional[int] = Field(default=None, ge=0, le=4)
    step: int = Field(..., ge=0, le=100)

class CircuitRunRequest(BaseModel):
    num_qubits: int = Field(default=2, ge=1, le=5)
    gates: List[GateItem] = Field(default_factory=list, max_length=100)
    shots: int = Field(default=1024, ge=100, le=8192)

class CodeRunRequest(BaseModel):
    code: str = Field(..., min_length=1, max_length=20000)
    language: Literal["python", "qasm"] = "python"
    shots: int = Field(default=1024, ge=100, le=8192)

class CircuitRunResponse(BaseModel):
    success: bool
    counts: Dict[str, int]
    probabilities: Dict[str, float]
    statevector: Optional[List[Dict[str, Any]]] = None
    bloch_vectors: Optional[List[Dict[str, float]]] = None
    output_log: Optional[str] = None
    error: Optional[str] = None
    execution_time_ms: float = 0.0

# --- Quantum Expert Tutor Schemas ---
class TutorContext(BaseModel):
    chapter_id: Optional[int] = None
    subchapter_id: Optional[int] = None
    current_topic: Optional[str] = Field(default=None, max_length=200)
    learning_level: str = Field(default="beginner", pattern="^(beginner|intermediate|advanced)$")
    language: str = Field(default="en", pattern="^(en|hi|hi-en)$")
    quiz_context: Optional[str] = Field(default=None, max_length=2000)
    assignment_context: Optional[str] = Field(default=None, max_length=2000)
    execution_results: Optional[Dict[str, Any]] = None

class TutorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    conversation_id: Optional[int] = None
    context: TutorContext = TutorContext()
    action: str = Field(default="chat", max_length=40)

class TutorResponse(BaseModel):
    conversation_id: int
    response: str
    sources: List[Dict[str, Any]] = []

class TutorConversationOut(BaseModel):
    id: int
    title: str
    chapter_id: Optional[int]
    subchapter_id: Optional[int]
    language: str
    learning_level: str
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True

class TutorMessageOut(BaseModel):
    id: int
    role: str
    content: str
    sources: Optional[List[Dict[str, Any]]] = None
    created_at: datetime

class TutorConversationDetail(TutorConversationOut):
    messages: List[TutorMessageOut] = []

class TutorDocumentIn(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1, max_length=12000)
    chapter_id: Optional[int] = None
    subchapter_id: Optional[int] = None
    language: str = Field(default="en", pattern="^(en|hi|hi-en)$")

# --- Dashboard & Analytics Schemas ---
class StudentDashboardData(BaseModel):
    full_name: str
    email: str
    xp: int
    streak_count: int
    current_level: int
    overall_progress_percentage: float
    completed_chapters_count: int
    total_chapters_count: int
    current_chapter_number: int
    current_chapter_title: str
    current_chapter_status: str
    total_learning_time_minutes: int
    average_quiz_score: float
    total_quizzes_taken: int
    assignments_approved_count: int
    assignments_pending_count: int
    recommended_chapter: Dict[str, Any]
    recent_activity: List[Dict[str, Any]]
    badges: List[Dict[str, Any]]

class AdminAnalytics(BaseModel):
    total_students: int
    active_students_7d: int
    chapter_completion_stats: List[Dict[str, Any]]
    average_quiz_score: float
    pending_assignments_count: int
    total_assignments_submitted: int
    recent_submissions: List[AssignmentSubmissionOut]
    score_distribution: List[Dict[str, Any]]
