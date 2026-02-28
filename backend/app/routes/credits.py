from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.auth.dependencies import get_current_user
from app.models.user import User
from app.models.health_credit import HealthCredit, CreditTransaction
from app.schemas.credits import (
    CreditBalanceResponse,
    CreditTransactionResponse,
    AddCreditsRequest,
    RedeemCreditsRequest,
)

router = APIRouter(prefix="/credits", tags=["Credit System"])

# Default credit amounts for different activities
CREDIT_REWARDS = {
    "regular_checkup": 15,
    "healthy_lifestyle": 10,
    "vaccination": 20,
    "annual_physical": 25,
    "preventive_screening": 20,
    "fitness_goal": 10,
    "mental_wellness": 10,
    "nutrition_tracking": 5,
}


def get_or_create_health_credit(db: Session, user_id: int) -> HealthCredit:
    record = db.query(HealthCredit).filter(HealthCredit.user_id == user_id).first()
    if not record:
        record = HealthCredit(user_id=user_id, total_credits=0)
        db.add(record)
        db.commit()
        db.refresh(record)
    return record


@router.get("/balance", response_model=CreditBalanceResponse)
def get_balance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get current health credit balance."""
    record = get_or_create_health_credit(db, current_user.id)
    return CreditBalanceResponse(total_credits=record.total_credits, user_id=current_user.id)


@router.get("/transactions", response_model=list[CreditTransactionResponse])
def list_transactions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List credit transactions for the user."""
    transactions = (
        db.query(CreditTransaction)
        .filter(CreditTransaction.user_id == current_user.id)
        .order_by(CreditTransaction.created_at.desc())
        .limit(50)
        .all()
    )
    return transactions


@router.post("/add")
def add_credits(
    payload: AddCreditsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add credits for healthy behavior (checkups, lifestyle, etc.)."""
    reason_key = payload.reason.strip().lower().replace(" ", "_")
    amount = payload.amount if payload.amount is not None else CREDIT_REWARDS.get(
        reason_key, 10
    )
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")

    record = get_or_create_health_credit(db, current_user.id)
    record.total_credits += amount
    txn = CreditTransaction(
        user_id=current_user.id,
        amount=amount,
        reason=payload.reason,
    )
    db.add(txn)
    db.commit()
    db.refresh(record)
    return {
        "message": "Credits added",
        "amount": amount,
        "new_balance": record.total_credits,
        "reason": payload.reason,
    }


@router.post("/redeem")
def redeem_credits(
    payload: RedeemCreditsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Redeem credits for a selected option (deduct balance)."""
    record = get_or_create_health_credit(db, current_user.id)

    reason_key = payload.reason.strip().lower().replace(" ", "_")
    amount = payload.amount if payload.amount is not None else CREDIT_REWARDS.get(
        reason_key, 10
    )
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    if record.total_credits < amount:
        raise HTTPException(status_code=400, detail="Insufficient credits to redeem this option")

    record.total_credits -= amount
    txn = CreditTransaction(
        user_id=current_user.id,
        amount=-amount,
        reason=f"redeem_{payload.reason}",
    )
    db.add(txn)
    db.commit()
    db.refresh(record)
    return {
        "message": "Credits redeemed",
        "amount": amount,
        "new_balance": record.total_credits,
        "reason": payload.reason,
    }
