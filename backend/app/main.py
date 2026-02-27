from fastapi import FastAPI
from app.database import engine
from app.models import user
from app.database import Base
from app.routes import auth
from app.models import facility
from app.routes import maps
from app.routes import admin, doctor, patient, chw

app = FastAPI()

Base.metadata.create_all(bind=engine)
app.include_router(auth.router)
app.include_router(maps.router)
app.include_router(admin.router)
app.include_router(doctor.router)
app.include_router(patient.router)
app.include_router(chw.router)

@app.get("/")
def root():
    return {"message": "Health System API is running 🚀"}