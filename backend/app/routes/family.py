from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.family_member import FamilyMember
from app.schemas.family import FamilyMemberCreate, FamilyMemberUpdate, FamilyMemberResponse

router = APIRouter(prefix="/family", tags=["Family Health Passport"])

def _payload_dict(model: FamilyMemberUpdate) -> dict:
    # Pydantic v2: model_dump. Pydantic v1: dict.
    if hasattr(model, "model_dump"):
        return model.model_dump(exclude_unset=True)  # type: ignore[attr-defined]
    return model.dict(exclude_unset=True)  # type: ignore[call-arg]


@router.get("/members", response_model=list[FamilyMemberResponse])
def list_family_members(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all family members for the logged-in user."""
    members = db.query(FamilyMember).filter(FamilyMember.user_id == current_user.id).all()
    return members


@router.post("/members", response_model=FamilyMemberResponse)
def add_family_member(
    payload: FamilyMemberCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a patient or family member."""
    member = FamilyMember(
        user_id=current_user.id,
        full_name=payload.full_name,
        relation=payload.relation,
        date_of_birth=payload.date_of_birth,
        blood_type=payload.blood_type,
        allergies=payload.allergies,
        medical_conditions=payload.medical_conditions,
        last_checkup_date=payload.last_checkup_date,
        notes=payload.notes,
    )
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


@router.get("/members/{member_id}", response_model=FamilyMemberResponse)
def get_family_member(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single family member by ID."""
    member = (
        db.query(FamilyMember)
        .filter(FamilyMember.id == member_id, FamilyMember.user_id == current_user.id)
        .first()
    )
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    return member


@router.patch("/members/{member_id}", response_model=FamilyMemberResponse)
def update_family_member(
    member_id: int,
    payload: FamilyMemberUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a family member."""
    member = (
        db.query(FamilyMember)
        .filter(FamilyMember.id == member_id, FamilyMember.user_id == current_user.id)
        .first()
    )
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    for k, v in _payload_dict(payload).items():
        setattr(member, k, v)
    db.commit()
    db.refresh(member)
    return member


@router.delete("/members/{member_id}")
def delete_family_member(
    member_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a family member."""
    member = (
        db.query(FamilyMember)
        .filter(FamilyMember.id == member_id, FamilyMember.user_id == current_user.id)
        .first()
    )
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    db.delete(member)
    db.commit()
    return {"message": "Family member deleted"}
