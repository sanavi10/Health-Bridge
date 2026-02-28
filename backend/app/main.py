from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app.models import user, facility
from app.models import family_member, health_credit  # noqa: F401 - ensure tables created
from app.database import Base
from app.routes import auth, maps
from app.routes import admin, doctor, patient, chw
from app.routes import family, credits
from sqlalchemy import text

app = FastAPI()

# Allow the Vite frontend to call this API in the browser (dev).
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _ensure_family_members_schema():
    """
    SQLite doesn't auto-migrate existing tables when SQLAlchemy models change.
    This keeps dev DBs working by adding any missing columns to family_members.
    """
    with engine.begin() as conn:
        # If the table doesn't exist yet, create_all will handle it.
        table_exists = conn.execute(
            text(
                "SELECT name FROM sqlite_master WHERE type='table' AND name='family_members'"
            )
        ).fetchone()
        if not table_exists:
            return

        cols = conn.execute(text("PRAGMA table_info('family_members')")).fetchall()
        existing = {row[1] for row in cols}  # row[1] is column name

        desired = {
            "date_of_birth": "DATE",
            "blood_type": "VARCHAR(16)",
            "allergies": "TEXT",
            "medical_conditions": "TEXT",
            "last_checkup_date": "DATE",
            "notes": "TEXT",
            "created_at": "DATETIME",
        }

        for col, col_type in desired.items():
            if col not in existing:
                conn.execute(text(f"ALTER TABLE family_members ADD COLUMN {col} {col_type}"))


Base.metadata.create_all(bind=engine)
_ensure_family_members_schema()
app.include_router(auth.router)
app.include_router(maps.router)
app.include_router(admin.router)
app.include_router(doctor.router)
app.include_router(patient.router)
app.include_router(chw.router)
app.include_router(family.router)
app.include_router(credits.router)

@app.get("/")
def root():
    return {"message": "Health System API is running 🚀"}