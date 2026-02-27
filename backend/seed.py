from app.database import SessionLocal
from app.models.facility import Facility

db = SessionLocal()

facilities = [
    Facility(
        name="Kokilaben Dhirubhai Ambani Hospital",
        address="Andheri West, Mumbai",
        latitude=19.1136,
        longitude=72.8697,
        specialization="cardiology",
        emergency_level_supported="high",
        capacity=250,
        is_active=True
    ),
    Facility(
        name="Lilavati Hospital",
        address="Bandra West, Mumbai",
        latitude=19.0509,
        longitude=72.8295,
        specialization="cardiology",
        emergency_level_supported="high",
        capacity=200,
        is_active=True
    ),
    Facility(
        name="Tata Memorial Hospital",
        address="Parel, Mumbai",
        latitude=19.0033,
        longitude=72.8424,
        specialization="oncology",
        emergency_level_supported="medium",
        capacity=300,
        is_active=True
    ),
    Facility(
        name="Nanavati Max Super Speciality Hospital",
        address="Vile Parle West, Mumbai",
        latitude=19.0955,
        longitude=72.8406,
        specialization="neurology",
        emergency_level_supported="high",
        capacity=220,
        is_active=True
    ),
    Facility(
        name="Jaslok Hospital",
        address="Pedder Road, Mumbai",
        latitude=18.9712,
        longitude=72.8090,
        specialization="orthopedics",
        emergency_level_supported="medium",
        capacity=180,
        is_active=True
    ),
    Facility(
        name="KEM Hospital",
        address="Parel, Mumbai",
        latitude=19.0005,
        longitude=72.8400,
        specialization="general",
        emergency_level_supported="low",
        capacity=350,
        is_active=True
    )
]

for facility in facilities:
    db.add(facility)

db.commit()
print("Mumbai facilities added successfully!")

db.close()