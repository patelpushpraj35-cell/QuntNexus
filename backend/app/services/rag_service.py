from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models import Chapter, Subchapter, TutorDocument


class RagService:
    @staticmethod
    def retrieve(db: Session, question: str, chapter_id: int | None = None,
                 subchapter_id: int | None = None, language: str = "en", limit: int = 5):
        docs = db.query(TutorDocument).filter(
            or_(TutorDocument.language == language, TutorDocument.language == "en")
        )
        if subchapter_id:
            docs = docs.filter(or_(TutorDocument.subchapter_id == subchapter_id,
                                   TutorDocument.subchapter_id.is_(None)))
        elif chapter_id:
            docs = docs.filter(or_(TutorDocument.chapter_id == chapter_id,
                                   TutorDocument.chapter_id.is_(None)))

        results = docs.limit(limit).all()
        sources = []
        for doc in results:
            sources.append({
                "title": doc.title,
                "chapter_id": doc.chapter_id,
                "subchapter_id": doc.subchapter_id,
            })

        if not results:
            chapter = db.query(Chapter).filter(Chapter.id == chapter_id).first() if chapter_id else None
            subchapter = db.query(Subchapter).filter(Subchapter.id == subchapter_id).first() if subchapter_id else None
            if subchapter:
                content = subchapter.content_hi if language.startswith("hi") and subchapter.content_hi else subchapter.content
                title = subchapter.title_hi if language.startswith("hi") and subchapter.title_hi else subchapter.title
                return content[:6000], [{"title": title, "chapter_id": subchapter.chapter_id,
                                         "subchapter_id": subchapter.id}]
            if chapter:
                description = chapter.description_hi if language.startswith("hi") and chapter.description_hi else chapter.description
                content = f"{chapter.title}\n{description}\n" + "\n".join(
                    s.content_hi if language.startswith("hi") and s.content_hi else s.content
                    for s in chapter.subchapters
                )
                return content[:6000], [{"title": chapter.title, "chapter_id": chapter.id, "subchapter_id": None}]
        return "\n\n".join(d.content for d in results)[:6000], sources
