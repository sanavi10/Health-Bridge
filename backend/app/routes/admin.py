from fastapi import APIRouter, Depends
from app.auth.dependencies import roles_required

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard")
def admin_dashboard(
    user=Depends(roles_required(["admin"]))
):
    return {"message": "Welcome Admin"}