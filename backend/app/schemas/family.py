from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional


class FamilyMemberCreate(BaseModel):
    full_name: str
    relation: str
    date_of_birth: Optional[date] = None
    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    medical_conditions: Optional[str] = None
    last_checkup_date: Optional[date] = None
    notes: Optional[str] = None


class FamilyMemberUpdate(BaseModel):
    full_name: Optional[str] = None
    relation: Optional[str] = None
    date_of_birth: Optional[date] = None
    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    medical_conditions: Optional[str] = None
    last_checkup_date: Optional[date] = None
    notes: Optional[str] = None


class FamilyMemberResponse(BaseModel):
    id: int
    user_id: int
    full_name: str
    relation: str
    date_of_birth: Optional[date] = None
    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    medical_conditions: Optional[str] = None
    last_checkup_date: Optional[date] = None
    notes: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        # Support both Pydantic v1 and v2
        orm_mode = True
        from_attributes = True
