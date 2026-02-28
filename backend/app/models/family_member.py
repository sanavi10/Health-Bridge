from sqlalchemy import Column, Integer, ForeignKey, String, Date, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class FamilyMember(Base):
    __tablename__ = "family_members"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    full_name = Column(String(255), nullable=False)
    relation = Column(String(64), nullable=False)  # self, spouse, child, parent, sibling, other
    date_of_birth = Column(Date, nullable=True)
    blood_type = Column(String(16), nullable=True)
    allergies = Column(Text, nullable=True)
    medical_conditions = Column(Text, nullable=True)
    last_checkup_date = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", backref="family_members")
