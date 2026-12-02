import unittest

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base
from app.models import (
    Achievement,
    Chapter,
    ChapterProgress,
    StudentProfile,
    User,
    UserAchievement,
)
from app.services.progression_service import complete_chapter_if_ready


class ChapterProgressionTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.session = sessionmaker(bind=self.engine)()

        self.student = User(
            full_name="Test Student",
            email="progression@example.com",
            hashed_password="test-hash",
            profile=StudentProfile(),
        )
        self.first_chapter = Chapter(
            chapter_number=1,
            title="First chapter",
            description="First chapter description",
        )
        self.second_chapter = Chapter(
            chapter_number=2,
            title="Second chapter",
            description="Second chapter description",
        )
        self.session.add_all([
            self.student,
            self.first_chapter,
            self.second_chapter,
            Achievement(
                badge_key="quantum_beginner",
                name="Quantum Beginner",
                description="Completed the first chapter.",
            ),
        ])
        self.session.commit()
        self.progress = ChapterProgress(
            user_id=self.student.id,
            chapter_id=self.first_chapter.id,
            status="assignment_pending",
            quiz_passed=True,
            assignment_approved=False,
        )
        self.session.add(self.progress)
        self.session.commit()

    def tearDown(self):
        self.session.close()
        self.engine.dispose()

    def test_requires_both_quiz_and_assignment_and_awards_once(self):
        self.assertFalse(complete_chapter_if_ready(
            self.session, self.progress, self.first_chapter
        ))
        self.assertIsNone(self.session.query(ChapterProgress).filter_by(
            chapter_id=self.second_chapter.id
        ).first())

        self.progress.assignment_approved = True
        self.assertTrue(complete_chapter_if_ready(
            self.session, self.progress, self.first_chapter
        ))
        self.session.commit()

        self.assertEqual(self.progress.status, "approved")
        self.assertEqual(self.student.profile.xp, 200)
        self.assertEqual(self.session.query(UserAchievement).filter_by(
            user_id=self.student.id
        ).count(), 1)
        self.assertEqual(self.session.query(ChapterProgress).filter_by(
            chapter_id=self.second_chapter.id
        ).one().status, "in_progress")

        self.assertTrue(complete_chapter_if_ready(
            self.session, self.progress, self.first_chapter
        ))
        self.session.commit()
        self.assertEqual(self.student.profile.xp, 200)
        self.assertEqual(self.session.query(UserAchievement).filter_by(
            user_id=self.student.id
        ).count(), 1)
