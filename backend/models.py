
from sqlalchemy import Column, Integer, String, Float, ForeignKey
from database import Base


# =========================================================
# USER TABLE
# =========================================================

class User(Base):
    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        String,
        nullable=False
    )

    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )

    password = Column(
        String,
        nullable=False
    )


# =========================================================
# PET TABLE
# =========================================================

class Pet(Base):
    __tablename__ = "pets"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    name = Column(
        String,
        nullable=False
    )

    animal_type = Column(
        String,
        nullable=False
    )

    breed = Column(
        String,
        nullable=True
    )

    age = Column(
        Float,
        nullable=True
    )

    gender = Column(
        String,
        nullable=True
    )

    weight = Column(
        Float,
        nullable=True
    )

    vaccination_status = Column(
        String,
        nullable=True
    )

    medical_history = Column(
        String,
        nullable=True
    )

    temperature = Column(
        Float,
        nullable=True
    )

    photo_path = Column(
        String,
        nullable=True
    )


class HealthAssessment(Base):
    __tablename__ = "health_assessments"

    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("pets.id"), nullable=False, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    symptoms = Column(String, nullable=False, default="{}")
    image_path = Column(String, nullable=True)
    predicted_condition = Column(String, nullable=True)
    risk_level = Column(String, nullable=True)
    confidence = Column(Float, nullable=True)
    recommendation = Column(String, nullable=True)
    created_at = Column(String, nullable=False)

class VaccinationRecord(Base):
    __tablename__ = "vaccination_records"

    id = Column(Integer, primary_key=True, index=True)

    pet_id = Column(
        Integer,
        ForeignKey("pets.id"),
        nullable=False,
        index=True
    )

    vaccine_name = Column(
        String,
        nullable=False
    )

    vaccination_date = Column(
        String,
        nullable=False
    )

    next_due_date = Column(
        String,
        nullable=True
    )

    veterinarian_name = Column(
        String,
        nullable=True
    )

    notes = Column(
        String,
        nullable=True
    )

class MedicalRecord(Base):
    __tablename__ = "medical_records"

    id = Column(Integer, primary_key=True, index=True)

    pet_id = Column(
        Integer,
        ForeignKey("pets.id"),
        nullable=False,
        index=True
    )

    visit_date = Column(
        String,
        nullable=False
    )

    diagnosis = Column(
        String,
        nullable=False
    )

    treatment = Column(
        String,
        nullable=True
    )

    medicines = Column(
        String,
        nullable=True
    )

    veterinarian_name = Column(
        String,
        nullable=True
    )

    notes = Column(
        String,
        nullable=True
    )
class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    pet_id = Column(Integer, ForeignKey("pets.id"), nullable=True, index=True)

    prediction = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)
    prediction_type = Column(String, nullable=False)
    created_at = Column(String, nullable=False)
# =========================================================
# APPOINTMENT TABLE
# =========================================================

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    owner_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    pet_id = Column(
        Integer,
        ForeignKey("pets.id"),
        nullable=False,
        index=True
    )

    veterinarian_name = Column(
        String,
        nullable=False
    )

    clinic_name = Column(
        String,
        nullable=True
    )

    appointment_date = Column(
        String,
        nullable=False
    )

    appointment_time = Column(
        String,
        nullable=False
    )

    reason = Column(
        String,
        nullable=True
    )

    status = Column(
        String,
        nullable=False,
        default="Pending"
    )

    created_at = Column(
        String,
        nullable=False
    )
