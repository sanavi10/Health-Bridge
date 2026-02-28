from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class CreditBalanceResponse(BaseModel):
    total_credits: int
    user_id: int


class CreditTransactionResponse(BaseModel):
    id: int
    amount: int
    reason: str
    created_at: datetime

    class Config:
        # Support both Pydantic v1 and v2
        orm_mode = True
        from_attributes = True


class AddCreditsRequest(BaseModel):
    reason: str  # e.g. "regular_checkup", "healthy_lifestyle", "vaccination"
    amount: Optional[int] = None  # optional override; otherwise use default for reason


class RedeemCreditsRequest(BaseModel):
    reason: str  # e.g. "regular_checkup"
    amount: Optional[int] = None  # optional override; otherwise use default for reason
