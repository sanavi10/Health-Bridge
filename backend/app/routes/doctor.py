from fastapi import APIRouter, Depends
from app.auth.dependencies import roles_required

router = APIRouter(prefix="/doctor", tags=["Doctor"])


@router.get("/panel")
def doctor_panel(
    user=Depends(roles_required(["doctor"]))
):
    return {"message": "Welcome Doctor"}
