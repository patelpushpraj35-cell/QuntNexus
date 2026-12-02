from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from app.database import get_db
from app.models import User, StudentProfile, ChapterProgress, Chapter
from app.schemas import UserRegister, UserLogin, Token, UserOut, UserProfileUpdate
from app.auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    if user_data.password != user_data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    
    existing_user = db.query(User).filter(User.email == user_data.email.lower()).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="An account with this email address already exists")
    
    # First registered user is student (unless specific email or admin already exists)
    role = "student"
    
    new_user = User(
        full_name=user_data.full_name.strip(),
        email=user_data.email.lower().strip(),
        phone_number=user_data.phone_number.strip() if user_data.phone_number else None,
        hashed_password=hash_password(user_data.password),
        role=role,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Create profile
    profile = StudentProfile(
        user_id=new_user.id,
        xp=50,
        streak_count=1,
        current_level=1,
        preferred_language="en",
        preferred_theme="dark"
    )
    db.add(profile)
    
    # Automatically unlock Chapter 1 for new student
    ch1 = db.query(Chapter).filter(Chapter.chapter_number == 1).first()
    if ch1:
        prog = ChapterProgress(
            user_id=new_user.id,
            chapter_id=ch1.id,
            status="in_progress",
            quiz_passed=False,
            assignment_submitted=False,
            assignment_approved=False
        )
        db.add(prog)
        
    db.commit()
    
    access_token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": new_user.role,
        "user_id": new_user.id,
        "full_name": new_user.full_name,
        "email": new_user.email
    }


@router.post("/login", response_model=Token)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_data.email.lower().strip()).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    
    if not user.is_active:
        raise HTTPException(status_code=400, detail="User account is deactivated")
        
    # Update last active date and check streak
    if user.profile:
        now = datetime.utcnow()
        if user.profile.last_active_date:
            diff_days = (now.date() - user.profile.last_active_date.date()).days
            if diff_days == 1:
                user.profile.streak_count += 1
            elif diff_days > 1:
                user.profile.streak_count = 1
        user.profile.last_active_date = now
        db.commit()
        
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role,
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email
    }


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    p = current_user.profile
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "phone_number": current_user.phone_number,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
        "xp": p.xp if p else 0,
        "streak_count": p.streak_count if p else 1,
        "current_level": p.current_level if p else 1,
        "bio": p.bio if p else "",
        "preferred_language": p.preferred_language if p else "en",
        "preferred_theme": p.preferred_theme if p else "dark"
    }


@router.put("/profile", response_model=UserOut)
def update_profile(
    update_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if update_data.full_name:
        current_user.full_name = update_data.full_name.strip()
    if update_data.phone_number is not None:
        current_user.phone_number = update_data.phone_number.strip()
        
    p = current_user.profile
    if not p:
        p = StudentProfile(user_id=current_user.id)
        db.add(p)
        
    if update_data.bio is not None:
        p.bio = update_data.bio.strip()
    if update_data.preferred_language in ["en", "hi"]:
        p.preferred_language = update_data.preferred_language
    if update_data.preferred_theme in ["light", "dark"]:
        p.preferred_theme = update_data.preferred_theme
        
    db.commit()
    db.refresh(current_user)
    return get_me(current_user=current_user, db=db)
