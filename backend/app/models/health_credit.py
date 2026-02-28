from sqlalchemy import Column, Integer, ForeignKey, String, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class HealthCredit(Base):
    __tablename__ = "health_credits"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    total_credits = Column(Integer, default=0)

    user = relationship("User")


class CreditTransaction(Base):
    __tablename__ = "credit_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Integer)  # +10 or -5
    reason = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")