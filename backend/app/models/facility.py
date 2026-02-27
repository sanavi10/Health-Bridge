from sqlalchemy import Column, Integer, String, Float, Boolean
from app.database import Base

class Facility(Base):
    __tablename__ = "facilities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    address = Column(String)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    specialization = Column(String)   # cardiology, ortho, general
    emergency_level_supported = Column(String)  # low, medium, high

    capacity = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)