from fastapi import APIRouter, Depends
from app.auth.dependencies import roles_required

router = APIRouter(prefix="/patient", tags=["Patient"])


@router.get("/dashboard")
def patient_dashboard(
    user=Depends(roles_required(["patient"]))
):
    return {"message": "Welcome Patient"}