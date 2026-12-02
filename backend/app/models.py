import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey, Enum, JSON
)
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone_number = Column(String(30), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="student", nullable=False)  # 'student' or 'admin'
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    chapter_progress = relationship("ChapterProgress", back_populates="user", cascade="all, delete-orphan")
    subchapter_progress = relationship("SubchapterProgress", back_populates="user", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="user", cascade="all, delete-orphan")
    assignment_submissions = relationship("AssignmentSubmission", foreign_keys="AssignmentSubmission.user_id", back_populates="user", cascade="all, delete-orphan")
    achievements = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")
    experiments = relationship("QuantumExperiment", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    xp = Column(Integer, default=0)
    streak_count = Column(Integer, default=1)
    last_active_date = Column(DateTime, default=datetime.datetime.utcnow)
    current_level = Column(Integer, default=1)
    bio = Column(Text, nullable=True)
    preferred_language = Column(String(10), default="en")  # 'en' or 'hi'
    preferred_theme = Column(String(10), default="dark")  # 'light' or 'dark'

    user = relationship("User", back_populates="profile")


class Chapter(Base):
    __tablename__ = "chapters"

    id = Column(Integer, primary_key=True, index=True)
    chapter_number = Column(Integer, unique=True, index=True, nullable=False)
    title = Column(String(255), nullable=False)
    title_hi = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    description_hi = Column(Text, nullable=True)
    learning_objectives = Column(JSON, default=list)  # list of strings
    learning_objectives_hi = Column(JSON, default=list)
    summary = Column(Text, nullable=True)
    summary_hi = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    order_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    subchapters = relationship("Subchapter", back_populates="chapter", cascade="all, delete-orphan", order_by="Subchapter.order_index")
    quiz = relationship("Quiz", back_populates="chapter", uselist=False, cascade="all, delete-orphan")
    assignment = relationship("Assignment", back_populates="chapter", uselist=False, cascade="all, delete-orphan")
    progress_records = relationship("ChapterProgress", back_populates="chapter", cascade="all, delete-orphan")


class Subchapter(Base):
    __tablename__ = "subchapters"

    id = Column(Integer, primary_key=True, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False)
    subchapter_number = Column(String(20), nullable=False)
    title = Column(String(255), nullable=False)
    title_hi = Column(String(255), nullable=True)
    content = Column(Text, nullable=False)  # Markdown / Rich HTML content
    content_hi = Column(Text, nullable=True)
    important_concepts = Column(JSON, default=list)
    important_concepts_hi = Column(JSON, default=list)
    diagram_type = Column(String(50), nullable=True)  # 'bloch', 'circuit', 'comparison', 'interference', 'chart'
    diagram_data = Column(JSON, nullable=True)
    order_index = Column(Integer, default=0)

    chapter = relationship("Chapter", back_populates="subchapters")
    progress_records = relationship("SubchapterProgress", back_populates="subchapter", cascade="all, delete-orphan")


class SubchapterProgress(Base):
    __tablename__ = "subchapter_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subchapter_id = Column(Integer, ForeignKey("subchapters.id", ondelete="CASCADE"), nullable=False)
    is_completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="subchapter_progress")
    subchapter = relationship("Subchapter", back_populates="progress_records")


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), unique=True, nullable=False)
    title = Column(String(255), nullable=False)
    title_hi = Column(String(255), nullable=True)
    time_limit_minutes = Column(Integer, default=15)
    passing_score_percentage = Column(Float, default=70.0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    chapter = relationship("Chapter", back_populates="quiz")
    questions = relationship("QuizQuestion", back_populates="quiz", cascade="all, delete-orphan", order_by="QuizQuestion.order_index")
    attempts = relationship("QuizAttempt", back_populates="quiz", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    question_text = Column(Text, nullable=False)
    question_text_hi = Column(Text, nullable=True)
    option_a = Column(String(500), nullable=False)
    option_b = Column(String(500), nullable=False)
    option_c = Column(String(500), nullable=False)
    option_d = Column(String(500), nullable=False)
    option_a_hi = Column(String(500), nullable=True)
    option_b_hi = Column(String(500), nullable=True)
    option_c_hi = Column(String(500), nullable=True)
    option_d_hi = Column(String(500), nullable=True)
    correct_option = Column(String(5), nullable=False)  # 'A', 'B', 'C', 'D'
    explanation = Column(Text, nullable=True)
    explanation_hi = Column(Text, nullable=True)
    order_index = Column(Integer, default=0)

    quiz = relationship("Quiz", back_populates="questions")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    score_percentage = Column(Float, nullable=False)
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    passed = Column(Boolean, default=False)
    time_spent_seconds = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="quiz_attempts")
    quiz = relationship("Quiz", back_populates="attempts")
    answers = relationship("QuizAttemptAnswer", back_populates="attempt", cascade="all, delete-orphan")


class QuizAttemptAnswer(Base):
    __tablename__ = "quiz_attempt_answers"

    id = Column(Integer, primary_key=True, index=True)
    attempt_id = Column(Integer, ForeignKey("quiz_attempts.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(Integer, ForeignKey("quiz_questions.id", ondelete="CASCADE"), nullable=False)
    selected_option = Column(String(5), nullable=False)  # 'A', 'B', 'C', 'D'
    is_correct = Column(Boolean, default=False)

    attempt = relationship("QuizAttempt", back_populates="answers")
    question = relationship("QuizQuestion")


class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), unique=True, nullable=False)
    title = Column(String(255), nullable=False)
    title_hi = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    description_hi = Column(Text, nullable=True)
    instructions = Column(Text, nullable=False)
    instructions_hi = Column(Text, nullable=True)
    max_score = Column(Integer, default=100)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    chapter = relationship("Chapter", back_populates="assignment")
    submissions = relationship("AssignmentSubmission", back_populates="assignment", cascade="all, delete-orphan")


class AssignmentSubmission(Base):
    __tablename__ = "assignment_submissions"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_size = Column(Integer, default=0)
    file_type = Column(String(50), nullable=True)
    submission_notes = Column(Text, nullable=True)
    status = Column(String(30), default="submitted")  # 'submitted', 'approved', 'rejected'
    admin_feedback = Column(Text, nullable=True)
    reviewed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    assignment = relationship("Assignment", back_populates="submissions")
    user = relationship("User", foreign_keys=[user_id], back_populates="assignment_submissions")
    reviewer = relationship("User", foreign_keys=[reviewed_by])


class ChapterProgress(Base):
    __tablename__ = "chapter_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=False)
    # Statuses: 'locked', 'in_progress', 'quiz_pending', 'quiz_failed', 'quiz_passed', 'assignment_pending', 'submitted', 'approved', 'completed'
    status = Column(String(40), default="locked")
    quiz_passed = Column(Boolean, default=False)
    assignment_submitted = Column(Boolean, default=False)
    assignment_approved = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="chapter_progress")
    chapter = relationship("Chapter", back_populates="progress_records")


class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True)
    badge_key = Column(String(50), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    name_hi = Column(String(100), nullable=True)
    description = Column(Text, nullable=False)
    description_hi = Column(Text, nullable=True)
    icon = Column(String(50), default="Award")
    xp_reward = Column(Integer, default=100)
    category = Column(String(50), default="milestone")


class UserAchievement(Base):
    __tablename__ = "user_achievements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    achievement_id = Column(Integer, ForeignKey("achievements.id", ondelete="CASCADE"), nullable=False)
    unlocked_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="achievements")
    achievement = relationship("Achievement")


class QuantumExperiment(Base):
    __tablename__ = "quantum_experiments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    circuit_json = Column(JSON, nullable=True)
    qasm_code = Column(Text, nullable=True)
    python_code = Column(Text, nullable=True)
    measurement_results = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User", back_populates="experiments")


class TutorConversation(Base):
    __tablename__ = "tutor_conversations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(200), default="Quantum Expert conversation")
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="SET NULL"), nullable=True)
    subchapter_id = Column(Integer, ForeignKey("subchapters.id", ondelete="SET NULL"), nullable=True)
    language = Column(String(10), default="en")
    learning_level = Column(String(20), default="beginner")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    messages = relationship("TutorMessage", back_populates="conversation", cascade="all, delete-orphan", order_by="TutorMessage.created_at")


class TutorMessage(Base):
    __tablename__ = "tutor_messages"
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("tutor_conversations.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(20), nullable=False)
    content = Column(Text, nullable=False)
    sources = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    conversation = relationship("TutorConversation", back_populates="messages")


class TutorDocument(Base):
    __tablename__ = "tutor_documents"
    id = Column(Integer, primary_key=True, index=True)
    chapter_id = Column(Integer, ForeignKey("chapters.id", ondelete="CASCADE"), nullable=True)
    subchapter_id = Column(Integer, ForeignKey("subchapters.id", ondelete="CASCADE"), nullable=True)
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    language = Column(String(10), default="en")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
