from fastapi import APIRouter, Depends
from app.auth.dependencies import roles_required

router = APIRouter(prefix="/chw", tags=["CHW"])


@router.get("/field-dashboard")
def chw_dashboard(
    user=Depends(roles_required(["chw"]))
):
    return {"message": "Welcome Community Health Worker"}