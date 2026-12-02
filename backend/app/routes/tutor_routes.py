import datetime
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.auth import get_current_user, require_admin
from app.models import TutorConversation, TutorMessage, TutorDocument, User
from app.schemas import (
    TutorChatRequest, TutorResponse, TutorConversationOut,
    TutorConversationDetail, TutorDocumentIn,
)
from app.services.gemini_service import GeminiService, GeminiConfigurationError
from app.services.rag_service import RagService

router = APIRouter(prefix="/api/tutor", tags=["Quantum Expert"])


def _system_prompt(language: str, level: str) -> str:
    language_rule = (
        "Reply primarily in natural Hindi or natural Hinglish, retaining important English quantum terms."
        if language.startswith("hi")
        else "Reply in clear English."
    )
    level_rule = {
        "beginner": "Use simple explanations, analogies, and a short follow-up question.",
        "intermediate": "Use structured explanations with formulas and practical examples.",
        "advanced": "Use rigorous technical detail and assume familiarity with linear algebra and quantum information.",
    }.get(level, "Use simple explanations.")
    return (
        "You are Quantum Expert, a knowledgeable quantum computing professor in the QuantNexus platform. "
        "Teach accurately, do not invent papers or execution results, identify uncertainty, and never claim "
        "you executed a circuit. Use course context when supplied and distinguish it from general knowledge. "
        f"{language_rule} {level_rule}"
    )


@router.post("/chat", response_model=TutorResponse)
async def chat(request: TutorChatRequest, http_request: Request, db: Session = Depends(get_db),
               current_user: User = Depends(get_current_user)):
    if request.context.language not in ["en", "hi", "hi-en"]:
        raise HTTPException(status_code=422, detail="Unsupported language")

    conversation = None
    is_new_conversation = False
    if request.conversation_id:
        conversation = db.query(TutorConversation).filter(
            TutorConversation.id == request.conversation_id,
            TutorConversation.user_id == current_user.id,
        ).first()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        is_new_conversation = True
        conversation = TutorConversation(
            user_id=current_user.id,
            chapter_id=request.context.chapter_id,
            subchapter_id=request.context.subchapter_id,
            language=request.context.language,
            learning_level=request.context.learning_level,
            title=(request.message[:80].strip() or "Quantum Expert conversation"),
        )
        db.add(conversation)
        db.commit()
        db.refresh(conversation)

    course_context, sources = RagService.retrieve(
        db, request.message, request.context.chapter_id,
        request.context.subchapter_id, request.context.language,
    )
    context_parts = []
    if request.context.current_topic:
        context_parts.append(f"Current topic: {request.context.current_topic}")
    if request.context.quiz_context:
        context_parts.append(f"Quiz context: {request.context.quiz_context}")
    if request.context.assignment_context:
        context_parts.append(f"Assignment context: {request.context.assignment_context}")
    if request.context.execution_results:
        context_parts.append(
            "Actual backend execution results (use these facts only): "
            f"{request.context.execution_results}"
        )
    if course_context:
        context_parts.append("Relevant QuantNexus course material:\n" + course_context)

    action_prompts = {
        "beginner": "Explain this like I am a beginner with a simple analogy.",
        "steps": "Explain this step by step.",
        "code": "Act as a code assistant: explain the code, identify errors, suggest fixes, and show corrected code.",
        "hint": "Give one progressive hint only. Do not reveal the full answer.",
        "quiz": "Generate relevant practice questions using the course content.",
        "summary": "Create a structured summary of the selected chapter.",
    }
    action_prefix = action_prompts.get(request.action)
    user_message = f"{action_prefix}\n{request.message}" if action_prefix else request.message

    history = [
        {"role": message.role, "content": message.content}
        for message in conversation.messages[-12:]
        if message.role in ["user", "assistant"]
    ]

    user_message_record = TutorMessage(conversation_id=conversation.id, role="user", content=user_message)
    db.add(user_message_record)
    db.commit()

    try:
        response_text = await GeminiService(http_request.app.state.gemini_http_client).generate(
            user_message,
            history=history,
            system_instruction=_system_prompt(request.context.language, request.context.learning_level),
            context="\n".join(context_parts),
        )
    except GeminiConfigurationError as exc:
        _remove_failed_message(db, conversation, user_message_record, is_new_conversation)
        raise HTTPException(status_code=503, detail=str(exc))
    except RuntimeError as exc:
        _remove_failed_message(db, conversation, user_message_record, is_new_conversation)
        raise HTTPException(status_code=502, detail=str(exc))

    db.add(TutorMessage(conversation_id=conversation.id, role="assistant",
                        content=response_text, sources=sources))
    conversation.updated_at = datetime.datetime.utcnow()
    db.commit()
    return {"conversation_id": conversation.id, "response": response_text, "sources": sources}


@router.post("/explain", response_model=TutorResponse)
async def explain(request: TutorChatRequest, http_request: Request, db: Session = Depends(get_db),
                  current_user: User = Depends(get_current_user)):
    request.action = "beginner"
    return await chat(request, http_request, db, current_user)


@router.post("/code-assistant", response_model=TutorResponse)
async def code_assistant(request: TutorChatRequest, http_request: Request, db: Session = Depends(get_db),
                         current_user: User = Depends(get_current_user)):
    request.action = "code"
    return await chat(request, http_request, db, current_user)


@router.post("/hint", response_model=TutorResponse)
async def hint(request: TutorChatRequest, http_request: Request, db: Session = Depends(get_db),
               current_user: User = Depends(get_current_user)):
    request.action = "hint"
    return await chat(request, http_request, db, current_user)


@router.post("/chapter-help", response_model=TutorResponse)
async def chapter_help(request: TutorChatRequest, http_request: Request, db: Session = Depends(get_db),
                       current_user: User = Depends(get_current_user)):
    request.action = "summary"
    return await chat(request, http_request, db, current_user)


@router.post("/quiz-generator", response_model=TutorResponse)
async def quiz_generator(request: TutorChatRequest, http_request: Request, db: Session = Depends(get_db),
                         current_user: User = Depends(get_current_user)):
    request.action = "quiz"
    return await chat(request, http_request, db, current_user)


@router.get("/conversations")
def conversations(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = db.query(TutorConversation).filter(
        TutorConversation.user_id == current_user.id
    ).order_by(TutorConversation.updated_at.desc()).all()
    return rows


@router.get("/conversations/{conversation_id}", response_model=TutorConversationDetail)
def conversation_detail(conversation_id: int, db: Session = Depends(get_db),
                        current_user: User = Depends(get_current_user)):
    conversation = db.query(TutorConversation).filter(
        TutorConversation.id == conversation_id,
        TutorConversation.user_id == current_user.id,
    ).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: int, db: Session = Depends(get_db),
                        current_user: User = Depends(get_current_user)):
    conversation = db.query(TutorConversation).filter(
        TutorConversation.id == conversation_id,
        TutorConversation.user_id == current_user.id,
    ).first()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conversation)
    db.commit()
    return {"success": True}


def _remove_failed_message(db: Session, conversation: TutorConversation,
                           message: TutorMessage, is_new_conversation: bool) -> None:
    if is_new_conversation:
        db.delete(conversation)
    else:
        db.delete(message)
    db.commit()


@router.post("/documents", status_code=201)
def add_document(request: TutorDocumentIn, db: Session = Depends(get_db),
                 admin: User = Depends(require_admin)):
    document = TutorDocument(**request.model_dump())
    db.add(document)
    db.commit()
    db.refresh(document)
    return {"id": document.id, "title": document.title}
