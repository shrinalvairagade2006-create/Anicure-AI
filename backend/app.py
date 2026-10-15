from datetime import date, time, datetime
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# ============================================================
# APPLICATION
# ============================================================

app = FastAPI(
    title="VetVision AI Backend",
    description="Backend API for managing pet healthcare",
    version="1.0.0",
)


# ============================================================
# CORS CONFIGURATION
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# TEMPORARY DATA STORAGE
# ============================================================
# Data is stored in memory and resets when the server restarts.
# Database integration can be added separately.

pets = []
appointments = []
vaccinations = []
medical_records = []


# ============================================================
# REQUEST MODELS
# ============================================================

class PetCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    animal_type: str = Field(min_length=1, max_length=50)
    breed: Optional[str] = None
    age: Optional[float] = Field(default=None, ge=0)
    gender: Optional[str] = "Unknown"
    weight: Optional[float] = Field(default=None, ge=0)


class AppointmentCreate(BaseModel):
    pet_id: int
    veterinarian_name: str = Field(min_length=1, max_length=100)
    clinic_name: Optional[str] = None
    appointment_date: date
    appointment_time: time
    reason: Optional[str] = None


class VaccinationCreate(BaseModel):
    pet_id: int
    vaccine_name: str = Field(min_length=1, max_length=100)
    vaccination_date: date
    next_due_date: Optional[date] = None
    veterinarian_name: Optional[str] = None
    notes: Optional[str] = None


class MedicalRecordCreate(BaseModel):
    pet_id: int
    title: str = Field(min_length=1, max_length=150)
    record_type: Optional[str] = "General"
    description: Optional[str] = None
    veterinarian_name: Optional[str] = None
    record_date: Optional[date] = None


# ============================================================
# HELPER FUNCTIONS
# ============================================================

def next_id(items: list) -> int:
    """Generate the next ID for a collection."""
    if not items:
        return 1

    return max(item["id"] for item in items) + 1


def find_item(items: list, item_id: int):
    """Find an item by its ID."""
    for item in items:
        if item["id"] == item_id:
            return item

    return None


def find_pet(pet_id: int):
    """Find a pet by its ID."""
    return find_item(pets, pet_id)


def validate_pet(pet_id: int):
    """Check whether a pet exists."""
    pet = find_pet(pet_id)

    if pet is None:
        raise HTTPException(
            status_code=404,
            detail="Pet not found",
        )

    return pet


# ============================================================
# ROOT AND HEALTH CHECK
# ============================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to VetVision AI Backend",
        "status": "running",
        "documentation": "/docs",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "VetVision AI Backend",
    }


# ============================================================
# PET MANAGEMENT
# ============================================================

@app.get("/pets")
def get_pets():
    return pets


@app.post("/pets", status_code=201)
def create_pet(pet_data: PetCreate):
    pet = pet_data.model_dump()

    pet["id"] = next_id(pets)
    pet["created_at"] = datetime.now().isoformat()

    pets.append(pet)

    return {
        "message": "Pet created successfully",
        "pet": pet,
    }


@app.get("/pets/{pet_id}")
def get_pet(pet_id: int):
    pet = find_pet(pet_id)

    if pet is None:
        raise HTTPException(
            status_code=404,
            detail="Pet not found",
        )

    return pet


@app.put("/pets/{pet_id}")
def update_pet(pet_id: int, pet_data: PetCreate):
    pet = find_pet(pet_id)

    if pet is None:
        raise HTTPException(
            status_code=404,
            detail="Pet not found",
        )

    updated_data = pet_data.model_dump()

    pet.update(updated_data)

    return {
        "message": "Pet updated successfully",
        "pet": pet,
    }


@app.delete("/pets/{pet_id}")
def delete_pet(pet_id: int):
    pet = find_pet(pet_id)

    if pet is None:
        raise HTTPException(
            status_code=404,
            detail="Pet not found",
        )

    pets.remove(pet)

    return {
        "message": "Pet deleted successfully",
        "pet_id": pet_id,
    }


# ============================================================
# APPOINTMENT MANAGEMENT
# ============================================================

@app.get("/appointments")
def get_appointments():
    return appointments


@app.post("/appointments", status_code=201)
def create_appointment(appointment_data: AppointmentCreate):
    validate_pet(appointment_data.pet_id)

    appointment = appointment_data.model_dump(mode="json")

    appointment["id"] = next_id(appointments)
    appointment["status"] = "Scheduled"
    appointment["created_at"] = datetime.now().isoformat()

    appointments.append(appointment)

    return {
        "message": "Appointment created successfully",
        "appointment": appointment,
    }


@app.get("/appointments/{appointment_id}")
def get_appointment(appointment_id: int):
    appointment = find_item(appointments, appointment_id)

    if appointment is None:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found",
        )

    return appointment


@app.patch("/appointments/{appointment_id}/cancel")
def cancel_appointment(appointment_id: int):
    appointment = find_item(appointments, appointment_id)

    if appointment is None:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found",
        )

    appointment["status"] = "Cancelled"

    return {
        "message": "Appointment cancelled successfully",
        "appointment": appointment,
    }


@app.delete("/appointments/{appointment_id}")
def delete_appointment(appointment_id: int):
    appointment = find_item(appointments, appointment_id)

    if appointment is None:
        raise HTTPException(
            status_code=404,
            detail="Appointment not found",
        )

    appointments.remove(appointment)

    return {
        "message": "Appointment deleted successfully",
    }


# ============================================================
# VACCINATION MANAGEMENT
# ============================================================

@app.get("/vaccinations")
def get_vaccinations(
    pet_id: Optional[int] = Query(default=None),
):
    if pet_id is None:
        return vaccinations

    return [
        vaccination
        for vaccination in vaccinations
        if vaccination["pet_id"] == pet_id
    ]


@app.post("/vaccinations", status_code=201)
def create_vaccination(vaccination_data: VaccinationCreate):
    validate_pet(vaccination_data.pet_id)

    vaccination = vaccination_data.model_dump(mode="json")

    vaccination["id"] = next_id(vaccinations)
    vaccination["created_at"] = datetime.now().isoformat()

    vaccinations.append(vaccination)

    return {
        "message": "Vaccination added successfully",
        "vaccination": vaccination,
    }


@app.get("/vaccinations/{vaccination_id}")
def get_vaccination(vaccination_id: int):
    vaccination = find_item(vaccinations, vaccination_id)

    if vaccination is None:
        raise HTTPException(
            status_code=404,
            detail="Vaccination not found",
        )

    return vaccination


@app.delete("/vaccinations/{vaccination_id}")
def delete_vaccination(vaccination_id: int):
    vaccination = find_item(vaccinations, vaccination_id)

    if vaccination is None:
        raise HTTPException(
            status_code=404,
            detail="Vaccination not found",
        )

    vaccinations.remove(vaccination)

    return {
        "message": "Vaccination deleted successfully",
    }


# ============================================================
# MEDICAL RECORD MANAGEMENT
# ============================================================

@app.get("/medical-records")
def get_medical_records(
    pet_id: Optional[int] = Query(default=None),
):
    if pet_id is None:
        return medical_records

    return [
        record
        for record in medical_records
        if record["pet_id"] == pet_id
    ]


@app.post("/medical-records", status_code=201)
def create_medical_record(record_data: MedicalRecordCreate):
    validate_pet(record_data.pet_id)

    record = record_data.model_dump(mode="json")

    record["id"] = next_id(medical_records)

    if record["record_date"] is None:
        record["record_date"] = date.today().isoformat()

    record["created_at"] = datetime.now().isoformat()

    medical_records.append(record)

    return {
        "message": "Medical record added successfully",
        "record": record,
    }


@app.get("/medical-records/{record_id}")
def get_medical_record(record_id: int):
    record = find_item(medical_records, record_id)

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found",
        )

    return record


@app.delete("/medical-records/{record_id}")
def delete_medical_record(record_id: int):
    record = find_item(medical_records, record_id)

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Medical record not found",
        )

    medical_records.remove(record)

    return {
        "message": "Medical record deleted successfully",
    }


# ============================================================
# DASHBOARD STATISTICS
# ============================================================

@app.get("/dashboard/stats")
def dashboard_stats():
    return {
        "total_pets": len(pets),
        "total_appointments": len(appointments),
        "scheduled_appointments": sum(
            1
            for appointment in appointments
            if appointment["status"] == "Scheduled"
        ),
        "total_vaccinations": len(vaccinations),
        "total_medical_records": len(medical_records),
    }


# ============================================================
# SERVER STATUS
# ============================================================

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )