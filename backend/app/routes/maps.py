from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.facility import Facility
from app.utils.location import calculate_distance

router = APIRouter(prefix="/maps", tags=["Maps"])

@router.post("/match")
def match_facility(
    user_lat: float,
    user_lon: float,
    required_specialization: str,
    emergency_level: str,
    db: Session = Depends(get_db)
):
    facilities = db.query(Facility).filter(
        Facility.specialization == required_specialization,
        Facility.emergency_level_supported == emergency_level,
        Facility.is_active == True
    ).all()

    results = []

    for facility in facilities:
        distance = calculate_distance(
            user_lat,
            user_lon,
            facility.latitude,
            facility.longitude
        )

        results.append({
            "facility": facility.name,
            "distance": distance
        })

    results.sort(key=lambda x: x["distance"])

    return results