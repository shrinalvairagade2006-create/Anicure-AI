from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from PIL import Image

import numpy as np
import pandas as pd

from pathlib import Path
from datetime import datetime

import os
import uuid
import json
from io import BytesIO

from dotenv import load_dotenv

from google import genai
from google.genai import types

from database import Base, engine, SessionLocal, get_db, ensure_compatibility_columns

from models import (
    User,
    Pet,
    VaccinationRecord,
    MedicalRecord,
    PredictionHistory,
    Appointment,
    HealthAssessment
)

from disease_info import get_disease_info


# =========================================================
# LOAD ENVIRONMENT
# =========================================================

load_dotenv()


# =========================================================
# DATABASE
# =========================================================

Base.metadata.create_all(
    bind=engine
)
ensure_compatibility_columns()


# =========================================================
# FASTAPI
# =========================================================

app = FastAPI(
    title="VetVision AI Backend",
    description="AI-powered veterinary healthcare backend",
    version="1.0.0"
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_origin_regex=r".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =========================================================
# PATHS
# =========================================================

BASE_DIR = Path(
    __file__
).resolve().parent

DOG_MODEL_PATH = (
    BASE_DIR /
    "models" /
    "vetvision_dog_skin_model.keras"
)

URGENCY_MODEL_PATH = (
    BASE_DIR /
    "models" /
    "vetvision_urgency_model.pkl"
)


# =========================================================
# GLOBAL VARIABLES
# =========================================================

model = None

class_names = []

CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.json"

if CLASS_NAMES_PATH.exists():
    class_names = json.loads(CLASS_NAMES_PATH.read_text(encoding="utf-8"))

urgency_model = None

gemini_client = None


# =========================================================
# LOAD DOG SKIN MODEL
# =========================================================

try:

    import tensorflow as tf

    print(
        "Loading VetVision Dog Skin AI model..."
    )

    if DOG_MODEL_PATH.exists():

        model = tf.keras.models.load_model(
            DOG_MODEL_PATH
        )

        print(
            "Dog Skin Model loaded successfully!"
        )

        print(
            "Dog Skin Classes:",
            class_names
        )

    else:

        print(
            "Dog skin model file not found:",
            DOG_MODEL_PATH
        )

except Exception as e:

    print(
        "Dog skin model loading error:",
        repr(e)
    )


# =========================================================
# LOAD URGENCY MODEL
# =========================================================

try:

    import joblib

    print(
        "Loading VetVision Pet Urgency AI model..."
    )

    if URGENCY_MODEL_PATH.exists():

        urgency_model = joblib.load(
            URGENCY_MODEL_PATH
        )

        print(
            "Pet Urgency Model loaded successfully!"
        )

        try:

            print(
                "Urgency Model Classes:",
                list(
                    urgency_model.classes_
                )
            )

        except Exception:

            print(
                "Urgency model classes unavailable."
            )

    else:

        print(
            "Urgency model file not found:",
            URGENCY_MODEL_PATH
        )

except Exception as e:

    print(
        "Urgency model loading error:",
        repr(e)
    )


# =========================================================
# GEMINI
# =========================================================

GEMINI_API_KEY = os.getenv(
    "GEMINI_API_KEY"
)

if GEMINI_API_KEY:

    try:

        gemini_client = genai.Client(
            api_key=GEMINI_API_KEY
        )

        print(
            "Gemini AI configured: True"
        )

    except Exception as e:

        print(
            "Gemini configuration error:",
            repr(e)
        )

        gemini_client = None

else:

    print(
        "Gemini AI configured: False"
    )


# =========================================================
# REQUEST MODELS
# =========================================================

class UrgencyRequest(BaseModel):

    pet_type: str
    pet_age_years: float
    pet_age_group: str
    pet_sex: str
    neutered_status: str
    breed_size: str
    vaccination_status: str
    environment: str
    medical_background: str
    recent_change: str
    main_symptom: str
    secondary_symptoms: str
    symptom_duration: str
    appetite_status: str
    water_intake: str
    energy_level: str
    pain_signs: str
    emergency_signs: str
    previous_occurrence: str


class SignupRequest(BaseModel):

    name: str
    email: str
    password: str


class LoginRequest(BaseModel):

    email: str
    password: str


class PetCreateRequest(BaseModel):

    owner_id: int
    name: str
    animal_type: str
    breed: str = ""
    age: float | None = None
    gender: str = ""
    weight: float | None = None
    vaccination_status: str = ""
    medical_history: str = ""


class PetUpdateRequest(BaseModel):

    name: str | None = None
    animal_type: str | None = None
    breed: str | None = None
    age: float | None = None
    gender: str | None = None
    weight: float | None = None
    vaccination_status: str | None = None
    medical_history: str | None = ""


class ChatMessage(BaseModel):

    sender: str
    text: str


class ChatRequest(BaseModel):

    message: str

    history: list[ChatMessage] = Field(
        default_factory=list
    )


class VaccinationCreateRequest(BaseModel):

    pet_id: int
    vaccine_name: str
    vaccination_date: str
    next_due_date: str = ""
    veterinarian_name: str = ""
    notes: str = ""


class MedicalRecordCreateRequest(BaseModel):

    pet_id: int
    visit_date: str
    diagnosis: str
    treatment: str = ""
    medicines: str = ""
    veterinarian_name: str = ""
    notes: str = ""


# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():

    return {

        "success": True,

        "message":
            "VetVision AI Backend is running.",

        "docs":
            "/docs"

    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health_check():

    return {

        "status":
            "healthy",

        "service":
            "VetVision AI Backend",

        "dog_skin_model_loaded":
            model is not None,

        "urgency_model_loaded":
            urgency_model is not None,

        "chat_ai_configured":
            gemini_client is not None

    }


# =========================================================
# SIGNUP
# =========================================================

@app.post("/signup")
def signup(
    data: SignupRequest
):

    db: Session = SessionLocal()

    try:

        existing_user = (
            db.query(User)
            .filter(
                User.email == data.email
            )
            .first()
        )

        if existing_user:

            return {

                "success":
                    False,

                "message":
                    "Email already registered."

            }

        user = User(

            name=data.name,

            email=data.email,

            password=data.password

        )

        db.add(user)

        db.commit()

        db.refresh(user)

        return {

            "success":
                True,

            "message":
                "Account created successfully.",

            "user": {

                "id":
                    user.id,

                "name":
                    user.name,

                "email":
                    user.email

            }

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "message":
                "Unable to create account.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# LOGIN
# =========================================================

@app.post("/login")
def login(
    data: LoginRequest
):

    db: Session = SessionLocal()

    try:

        user = (
            db.query(User)
            .filter(
                User.email == data.email
            )
            .first()
        )

        if not user:

            return {

                "success":
                    False,

                "message":
                    "Invalid email or password."

            }

        if user.password != data.password:

            return {

                "success":
                    False,

                "message":
                    "Invalid email or password."

            }

        return {

            "success":
                True,

            "message":
                "Login successful.",

            "user": {

                "id":
                    user.id,

                "name":
                    user.name,

                "email":
                    user.email

            }

        }

    except Exception as e:

        return {

            "success":
                False,

            "message":
                "Unable to login.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# CREATE PET
# =========================================================

@app.post("/pets")
def create_pet(
    data: PetCreateRequest
):

    db: Session = SessionLocal()

    try:

        user = (
            db.query(User)
            .filter(
                User.id == data.owner_id
            )
            .first()
        )

        if not user:

            return {

                "success":
                    False,

                "message":
                    "Owner not found."

            }

        pet = Pet(

            owner_id=data.owner_id,

            name=data.name,

            animal_type=data.animal_type,

            breed=data.breed,

            age=data.age,

            gender=data.gender,

            weight=data.weight,

            vaccination_status=data.vaccination_status,

            medical_history=data.medical_history

        )

        db.add(pet)

        db.commit()

        db.refresh(pet)

        return {

            "success":
                True,

            "message":
                "Pet created successfully.",

            "pet": {

                "id":
                    pet.id,

                "owner_id":
                    pet.owner_id,

                "name":
                    pet.name,

                "animal_type":
                    pet.animal_type,

                "breed":
                    pet.breed,

                "age":
                    pet.age,

                "gender":
                    pet.gender,

                "weight":
                    pet.weight,

                "vaccination_status":
                    pet.vaccination_status,

                "medical_history":
                    pet.medical_history

            }

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "message":
                "Unable to create pet.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# GET PETS
# =========================================================

@app.get("/pets/{owner_id}")
def get_pets(
    owner_id: int
):

    db: Session = SessionLocal()

    try:

        pets = (
            db.query(Pet)
            .filter(
                Pet.owner_id == owner_id
            )
            .all()
        )

        return {

            "success":
                True,

            "pets": [

                {

                    "id":
                        pet.id,

                    "owner_id":
                        pet.owner_id,

                    "name":
                        pet.name,

                    "animal_type":
                        pet.animal_type,

                    "breed":
                        pet.breed,

                    "age":
                        pet.age,

                    "gender":
                        pet.gender,

                    "weight":
                        pet.weight,

                    "vaccination_status":
                        pet.vaccination_status,

                    "medical_history":
                        pet.medical_history

                }

                for pet in pets

            ]

        }

    except Exception as e:

        return {

            "success":
                False,

            "message":
                "Unable to fetch pets.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# UPDATE PET
# =========================================================

@app.put("/pets/{pet_id}")
def update_pet(
    pet_id: int,
    data: PetUpdateRequest
):

    db: Session = SessionLocal()

    try:

        pet = (
            db.query(Pet)
            .filter(
                Pet.id == pet_id
            )
            .first()
        )

        if not pet:

            return {

                "success":
                    False,

                "message":
                    "Pet not found."

            }

        update_data = data.model_dump(
            exclude_unset=True
        )

        for key, value in update_data.items():

            setattr(
                pet,
                key,
                value
            )

        db.commit()

        db.refresh(pet)

        return {

            "success":
                True,

            "message":
                "Pet updated successfully.",

            "pet": {

                "id":
                    pet.id,

                "owner_id":
                    pet.owner_id,

                "name":
                    pet.name,

                "animal_type":
                    pet.animal_type,

                "breed":
                    pet.breed,

                "age":
                    pet.age,

                "gender":
                    pet.gender,

                "weight":
                    pet.weight,

                "vaccination_status":
                    pet.vaccination_status,

                "medical_history":
                    pet.medical_history

            }

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "message":
                "Unable to update pet.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# DELETE PET
# =========================================================

@app.delete("/pets/{pet_id}")
def delete_pet(
    pet_id: int
):

    db: Session = SessionLocal()

    try:

        pet = (
            db.query(Pet)
            .filter(
                Pet.id == pet_id
            )
            .first()
        )

        if not pet:

            return {

                "success":
                    False,

                "message":
                    "Pet not found."

            }

        db.delete(pet)

        db.commit()

        return {

            "success":
                True,

            "message":
                "Pet deleted successfully."

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "message":
                "Unable to delete pet.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# IMAGE UPLOAD
# =========================================================

@app.post("/upload")
async def upload_image(
    file: UploadFile = File(...)
):

    try:

        extension = Path(
            file.filename or ""
        ).suffix

        filename = (
            f"{uuid.uuid4()}{extension}"
        )

        upload_dir = (
            BASE_DIR /
            "uploads"
        )

        upload_dir.mkdir(
            exist_ok=True
        )

        file_path = (
            upload_dir /
            filename
        )

        contents = await file.read()

        with open(
            file_path,
            "wb"
        ) as output_file:

            output_file.write(
                contents
            )

        return {

            "success":
                True,

            "filename":
                filename,

            "message":
                "Image uploaded successfully."

        }

    except Exception as e:

        return {

            "success":
                False,

            "error":
                str(e),

            "message":
                "Unable to upload image."

        }


# =========================================================
# DOG SKIN DISEASE PREDICTION
# =========================================================

@app.post("/predict")
async def predict_disease(

    file: UploadFile = File(...),

    owner_id: int | None = Form(None),

    pet_id: int | None = Form(None)

):

    db: Session = SessionLocal()

    try:

        if model is None:

            return {

                "success":
                    False,

                "message":
                    "Dog skin AI model is not available."

            }

        image = Image.open(
            file.file
        ).convert("RGB")

        image = image.resize(
            (224, 224)
        )

        image_array = np.array(
            image,
            dtype=np.float32
        )

        image_array = np.expand_dims(
            image_array,
            axis=0
        )

        predictions = model.predict(
            image_array,
            verbose=0
        )

        predicted_index = int(
            np.argmax(
                predictions[0]
            )
        )

        predicted_class = class_names[
            predicted_index
        ]

        confidence = float(
            predictions[0][
                predicted_index
            ]
        )

        confidence_percentage = round(
            confidence * 100,
            2
        )

        # =================================================
        # DISEASE INFORMATION
        # =================================================

        disease_info = get_disease_info(
            predicted_class
        )

        # =================================================
        # SAVE PREDICTION HISTORY
        # =================================================

        history_saved = False

        if owner_id is not None:

            history_record = PredictionHistory(

                owner_id=owner_id,

                pet_id=pet_id,

                prediction=predicted_class,

                confidence=confidence_percentage,

                prediction_type="Dog Skin Disease",

                created_at=datetime.now().isoformat()

            )

            db.add(
                history_record
            )

            db.commit()

            db.refresh(
                history_record
            )

            history_saved = True

        return {

            "success":
                True,

            "prediction":
                predicted_class,

            "confidence":
                confidence_percentage,

            "disease_info":
                disease_info,

            "history_saved":
                history_saved,

            "message":
                "AI prediction generated successfully"

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "error":
                str(e),

            "message":
                "Unable to process image"

        }

    finally:

        db.close()


# =========================================================
# PET URGENCY SCREENING
# =========================================================

@app.post("/urgency")
async def predict_urgency(
    data: UrgencyRequest
):

    try:

        if urgency_model is None:

            return {

                "success":
                    False,

                "message":
                    "Pet urgency AI model is not available."

            }

        input_data = data.model_dump()

        input_data[
            "has_emergency_sign"
        ] = int(

            input_data[
                "emergency_signs"
            ] != "None reported"

        )

        feature_cols = [

            "pet_type",
            "pet_age_years",
            "pet_age_group",
            "pet_sex",
            "neutered_status",
            "breed_size",
            "vaccination_status",
            "environment",
            "medical_background",
            "recent_change",
            "main_symptom",
            "secondary_symptoms",
            "symptom_duration",
            "appetite_status",
            "water_intake",
            "energy_level",
            "pain_signs",
            "emergency_signs",
            "has_emergency_sign",
            "previous_occurrence"

        ]

        input_df = pd.DataFrame(

            [input_data],

            columns=feature_cols

        )

        prediction = urgency_model.predict(
            input_df
        )

        probabilities = (
            urgency_model.predict_proba(
                input_df
            )
        )

        predicted_class = str(
            prediction[0]
        )

        predicted_index = int(
            np.argmax(
                probabilities[0]
            )
        )

        confidence = float(
            probabilities[0][
                predicted_index
            ]
        )

        recommendations = {

            "Emergency":
                "Seek immediate veterinary care.",

            "High":
                "Consult a veterinarian as soon as possible.",

            "Medium":
                "Monitor your pet closely and consider veterinary consultation.",

            "Low":
                "Continue monitoring and follow basic pet-care guidance."

        }

        return {

            "success":
                True,

            "urgency_level":
                predicted_class,

            "confidence":
                round(
                    confidence * 100,
                    2
                ),

            "recommended_next_step":
                recommendations.get(

                    predicted_class,

                    "Consult a veterinarian."

                ),

            "message":
                "AI urgency screening generated successfully."

        }

    except Exception as e:

        return {

            "success":
                False,

            "error":
                str(e),

            "message":
                "Unable to process urgency screening."

        }


# =========================================================
# PREDICTION HISTORY
# =========================================================

@app.get("/prediction-history/{owner_id}")
def get_prediction_history(
    owner_id: int
):

    db: Session = SessionLocal()

    try:

        records = (

            db.query(
                PredictionHistory,
                Pet.name
            )

            .outerjoin(
                Pet,
                PredictionHistory.pet_id == Pet.id
            )

            .filter(
                PredictionHistory.owner_id == owner_id
            )

            .order_by(
                PredictionHistory.id.desc()
            )

            .all()

        )

        return {

            "success":
                True,

            "history": [

                {

                    "id":
                        record.id,

                    "owner_id":
                        record.owner_id,

                    "pet_id":
                        record.pet_id,

                    "pet_name":
                        pet_name,

                    "prediction":
                        record.prediction,

                    "confidence":
                        record.confidence,

                    "prediction_type":
                        record.prediction_type,

                    "created_at":
                        record.created_at

                }

                for record, pet_name in records

            ]

        }

    except Exception as e:

        return {

            "success":
                False,

            "message":
                "Unable to fetch prediction history.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# VETVISION AI CHAT
# =========================================================

@app.post("/chat")
async def veterinary_chat(
    data: ChatRequest
):

    user_message = data.message.strip()

    print(
        "CHAT REQUEST:",
        user_message
    )

    if not user_message:

        return {

            "success":
                False,

            "response":
                "Please enter a question about your pet."

        }

    if gemini_client is None:

        return {

            "success":
                False,

            "response":
                "Gemini AI is not configured. Please check GEMINI_API_KEY in the backend .env file."

        }

    instructions = """

You are VetVision AI, a friendly veterinary health assistant.

You provide preliminary educational information and safe
general guidance for animals.

You can discuss dogs, cats, cows, birds, horses, goats,
and other common animals.

CONVERSATION RULES:

1. Talk naturally like a helpful AI assistant.

2. Support English, Hindi and Hinglish.

3. If the user speaks Hindi or Hinglish, respond in simple
Hindi/Hinglish.

4. If the user speaks English, respond in English.

5. Remember the conversation history provided to you.

6. If the user asks a follow-up question, understand it
using the previous conversation context.

7. Give complete answers. Do not stop in the middle of
a sentence.

8. For questions asking "deep", "detail", "reasons",
"explain", or similar wording, provide a structured,
detailed answer with useful explanations.

9. Keep normal answers reasonably concise, but do not
truncate important safety information.

VETERINARY SAFETY:

1. Never claim that you have made a definitive diagnosis.

2. Do not prescribe prescription medicines.

3. Do not give dangerous medication instructions.

4. If emergency symptoms are present, recommend immediate
veterinary care.

Emergency signs include:

- difficulty breathing
- collapse
- unconsciousness
- seizures
- severe bleeding
- poisoning
- severe trauma
- inability to stand
- rapidly worsening condition
- severe abdominal swelling or pain

5. Ask relevant follow-up questions when necessary:

- animal species
- age
- breed
- symptoms
- duration
- appetite
- water intake
- energy level
- vomiting or diarrhea
- pain signs
- previous medical history

6. Give practical and easy-to-understand guidance.

7. Never invent medical records or test results.

8. Clearly explain that AI guidance cannot replace an
examination by a qualified veterinarian.

9. For animal behavior questions, explain multiple possible
causes and practical observations the owner can make.

10. For potentially serious symptoms, clearly explain when
a veterinarian should be contacted.

"""

    # =====================================================
    # GEMINI HISTORY
    # =====================================================

    gemini_history = []

    for item in data.history:

        text = item.text.strip()

        if not text:
            continue

        if item.sender == "user":

            gemini_history.append(

                types.Content(

                    role="user",

                    parts=[
                        types.Part(
                            text=text
                        )
                    ]

                )

            )

        elif item.sender == "ai":

            gemini_history.append(

                types.Content(

                    role="model",

                    parts=[
                        types.Part(
                            text=text
                        )
                    ]

                )

            )

    # =====================================================
    # CLEAN HISTORY
    # =====================================================

    cleaned_history = []

    expected_role = "user"

    for item in gemini_history:

        if item.role == expected_role:

            cleaned_history.append(
                item
            )

            if expected_role == "user":

                expected_role = "model"

            else:

                expected_role = "user"

    # =====================================================
    # MODEL FALLBACK
    # =====================================================

    models_to_try = [

        "gemini-3.6-flash",

        "gemini-3.7-flash",

        "gemini-3.5-flash-lite"

    ]

    for model_name in models_to_try:

        print(
            "Trying Gemini model:",
            model_name
        )

        try:

            chat = gemini_client.chats.create(

                model=model_name,

                history=cleaned_history,

                config=types.GenerateContentConfig(

                    system_instruction=instructions,

                    temperature=0.4,

                    max_output_tokens=1800

                )

            )

            response = chat.send_message(
                user_message
            )

            print(
                "Gemini response received from:",
                model_name
            )

            ai_response = getattr(
                response,
                "text",
                None
            )

            if ai_response:

                ai_response = (
                    ai_response.strip()
                )

            if not ai_response:

                try:

                    candidates = getattr(
                        response,
                        "candidates",
                        []
                    )

                    for candidate in candidates:

                        content = getattr(
                            candidate,
                            "content",
                            None
                        )

                        if not content:
                            continue

                        parts = getattr(
                            content,
                            "parts",
                            []
                        )

                        text_parts = []

                        for part in parts:

                            part_text = getattr(
                                part,
                                "text",
                                None
                            )

                            if part_text:

                                text_parts.append(
                                    part_text
                                )

                        if text_parts:

                            ai_response = (
                                "\n".join(
                                    text_parts
                                ).strip()
                            )

                            break

                except Exception as extraction_error:

                    print(
                        "TEXT EXTRACTION ERROR:",
                        repr(
                            extraction_error
                        )
                    )

            if not ai_response:

                print(
                    "Gemini returned an empty response from:",
                    model_name
                )

                continue

            print(
                "Gemini text response generated successfully."
            )

            print(
                "Successful Gemini model:",
                model_name
            )

            return {

                "success":
                    True,

                "response":
                    ai_response,

                "model":
                    model_name

            }

        except Exception as e:

            error_text = str(e)

            print(
                "VETVISION GEMINI ERROR:",
                model_name,
                repr(e)
            )

            if (

                "503" in error_text

                or "UNAVAILABLE" in error_text

                or "429" in error_text

                or "RESOURCE_EXHAUSTED" in error_text

                or "500" in error_text

                or "INTERNAL" in error_text

            ):

                print(
                    "Temporary Gemini server problem."
                )

                print(
                    "Trying next Gemini model..."
                )

                continue

            return {

                "success":
                    False,

                "response":
                    "Sorry, VetVision AI could not process your request right now. Please try again or consult a veterinarian if the problem is serious.",

                "error":
                    error_text

            }

    return {

        "success":
            False,

        "response":
            "VetVision AI is temporarily busy. Please try again in a moment."

    }


# =========================================================
# CREATE VACCINATION RECORD
# =========================================================

@app.post("/vaccinations")
def create_vaccination(
    data: VaccinationCreateRequest
):

    db: Session = SessionLocal()

    try:

        pet = (
            db.query(Pet)
            .filter(
                Pet.id == data.pet_id
            )
            .first()
        )

        if not pet:

            return {

                "success":
                    False,

                "message":
                    "Pet not found."

            }

        record = VaccinationRecord(

            pet_id=data.pet_id,

            vaccine_name=data.vaccine_name,

            vaccination_date=data.vaccination_date,

            next_due_date=data.next_due_date,

            veterinarian_name=data.veterinarian_name,

            notes=data.notes

        )

        db.add(record)

        db.commit()

        db.refresh(record)

        return {

            "success":
                True,

            "message":
                "Vaccination record created successfully.",

            "vaccination": {

                "id":
                    record.id,

                "pet_id":
                    record.pet_id,

                "vaccine_name":
                    record.vaccine_name,

                "vaccination_date":
                    record.vaccination_date,

                "next_due_date":
                    record.next_due_date,

                "veterinarian_name":
                    record.veterinarian_name,

                "notes":
                    record.notes

            }

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "message":
                "Unable to create vaccination record.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# GET VACCINATION RECORDS
# =========================================================

@app.get("/vaccinations/{pet_id}")
def get_vaccinations(
    pet_id: int
):

    db: Session = SessionLocal()

    try:

        records = (
            db.query(VaccinationRecord)
            .filter(
                VaccinationRecord.pet_id == pet_id
            )
            .all()
        )

        return {

            "success":
                True,

            "vaccinations": [

                {

                    "id":
                        record.id,

                    "pet_id":
                        record.pet_id,

                    "vaccine_name":
                        record.vaccine_name,

                    "vaccination_date":
                        record.vaccination_date,

                    "next_due_date":
                        record.next_due_date,

                    "veterinarian_name":
                        record.veterinarian_name,

                    "notes":
                        record.notes

                }

                for record in records

            ]

        }

    except Exception as e:

        return {

            "success":
                False,

            "message":
                "Unable to fetch vaccination records.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# CREATE MEDICAL RECORD
# =========================================================

@app.post("/medical-records")
def create_medical_record(
    data: MedicalRecordCreateRequest
):

    db: Session = SessionLocal()

    try:

        pet = (
            db.query(Pet)
            .filter(
                Pet.id == data.pet_id
            )
            .first()
        )

        if not pet:

            return {

                "success":
                    False,

                "message":
                    "Pet not found."

            }

        record = MedicalRecord(

            pet_id=data.pet_id,

            visit_date=data.visit_date,

            diagnosis=data.diagnosis,

            treatment=data.treatment,

            medicines=data.medicines,

            veterinarian_name=data.veterinarian_name,

            notes=data.notes

        )

        db.add(record)

        db.commit()

        db.refresh(record)

        return {

            "success":
                True,

            "message":
                "Medical record created successfully.",

            "medical_record": {

                "id":
                    record.id,

                "pet_id":
                    record.pet_id,

                "visit_date":
                    record.visit_date,

                "diagnosis":
                    record.diagnosis,

                "treatment":
                    record.treatment,

                "medicines":
                    record.medicines,

                "veterinarian_name":
                    record.veterinarian_name,

                "notes":
                    record.notes

            }

        }

    except Exception as e:

        db.rollback()

        return {

            "success":
                False,

            "message":
                "Unable to create medical record.",

            "error":
                str(e)

        }

    finally:

        db.close()


# =========================================================
# GET MEDICAL RECORDS
# =========================================================

@app.get("/medical-records/{pet_id}")
def get_medical_records(
    pet_id: int
):

    db: Session = SessionLocal()

    try:

        records = (
            db.query(MedicalRecord)
            .filter(
                MedicalRecord.pet_id == pet_id
            )
            .all()
        )

        return {

            "success":
                True,

            "medical_records": [

                {

                    "id":
                        record.id,

                    "pet_id":
                        record.pet_id,

                    "visit_date":
                        record.visit_date,

                    "diagnosis":
                        record.diagnosis,

                    "treatment":
                        record.treatment,

                    "medicines":
                        record.medicines,

                    "veterinarian_name":
                        record.veterinarian_name,

                    "notes":
                        record.notes

                }

                for record in records

            ]

        }

    except Exception as e:

        return {

            "success":
                False,

            "message":
                "Unable to fetch medical records.",

            "error":
                str(e)

        }

    finally:

        db.close()
# =========================================================
# APPOINTMENT APIs
# =========================================================

@app.post("/appointments")
async def create_appointment(
    owner_id: int = Form(...),
    pet_id: int = Form(...),
    veterinarian_name: str = Form(...),
    clinic_name: str = Form(""),
    appointment_date: str = Form(...),
    appointment_time: str = Form(...),
    reason: str = Form("")
):
    db = SessionLocal()

    try:
        pet = db.query(Pet).filter(
            Pet.id == pet_id,
            Pet.owner_id == owner_id
        ).first()

        if not pet:
            return {
                "success": False,
                "message": "Pet not found for this owner."
            }

        appointment = Appointment(
            owner_id=owner_id,
            pet_id=pet_id,
            veterinarian_name=veterinarian_name,
            clinic_name=clinic_name,
            appointment_date=appointment_date,
            appointment_time=appointment_time,
            reason=reason,
            status="Pending",
            created_at=datetime.now().isoformat()
        )

        db.add(appointment)
        db.commit()
        db.refresh(appointment)

        return {
            "success": True,
            "message": "Appointment booked successfully.",
            "appointment": {
                "id": appointment.id,
                "owner_id": appointment.owner_id,
                "pet_id": appointment.pet_id,
                "veterinarian_name": appointment.veterinarian_name,
                "clinic_name": appointment.clinic_name,
                "appointment_date": appointment.appointment_date,
                "appointment_time": appointment.appointment_time,
                "reason": appointment.reason,
                "status": appointment.status,
                "created_at": appointment.created_at
            }
        }

    except Exception as e:
        db.rollback()

        return {
            "success": False,
            "message": str(e)
        }

    finally:
        db.close()


@app.get("/appointments/{owner_id}")
async def get_appointments(owner_id: int):
    db = SessionLocal()

    try:
        appointments = (
            db.query(Appointment, Pet.name)
            .outerjoin(
                Pet,
                Appointment.pet_id == Pet.id
            )
            .filter(
                Appointment.owner_id == owner_id
            )
            .order_by(
                Appointment.id.desc()
            )
            .all()
        )

        history = []

        for appointment, pet_name in appointments:
            history.append({
                "id": appointment.id,
                "owner_id": appointment.owner_id,
                "pet_id": appointment.pet_id,
                "pet_name": pet_name,
                "veterinarian_name": appointment.veterinarian_name,
                "clinic_name": appointment.clinic_name,
                "appointment_date": appointment.appointment_date,
                "appointment_time": appointment.appointment_time,
                "reason": appointment.reason,
                "status": appointment.status,
                "created_at": appointment.created_at
            })

        return {
            "success": True,
            "appointments": history
        }

    finally:
        db.close()


@app.delete("/appointments/{appointment_id}")
async def cancel_appointment(appointment_id: int):
    db = SessionLocal()

    try:
        appointment = db.query(Appointment).filter(
            Appointment.id == appointment_id
        ).first()

        if not appointment:
            return {
                "success": False,
                "message": "Appointment not found."
            }

        appointment.status = "Cancelled"

        db.commit()

        return {
            "success": True,
            "message": "Appointment cancelled successfully."
        }

    finally:
        db.close()


# =========================================================
# VETCARE FLUTTER COMPATIBILITY API
# =========================================================

class AnimalCreateRequest(BaseModel):
    owner_id: int
    name: str
    species: str = ""
    breed: str = ""
    gender: str = ""
    age: float | None = None
    weight: float | None = None
    temperature: float | None = None
    photo_path: str | None = None


class AssessmentCreateRequest(BaseModel):
    owner_id: int
    animal_id: int
    appetite: str = ""
    activity_level: str = ""
    water_intake: str = ""
    vomiting: bool = False
    diarrhea: bool = False
    coughing: bool = False
    skin_problem: bool = False
    eye_discharge: bool = False
    symptoms: dict[str, object] = Field(default_factory=dict)


def _pet_payload(pet: Pet):
    return {
        "id": pet.id,
        "owner_id": pet.owner_id,
        "name": pet.name,
        "species": pet.animal_type,
        "animal_type": pet.animal_type,
        "breed": pet.breed,
        "gender": pet.gender,
        "age": pet.age,
        "weight": pet.weight,
        "temperature": getattr(pet, "temperature", None),
        "photo_path": getattr(pet, "photo_path", None),
        "vaccination_status": pet.vaccination_status,
        "medical_history": pet.medical_history,
    }


def _assessment_payload(assessment: HealthAssessment):
    try:
        symptoms = json.loads(assessment.symptoms or "{}")
    except json.JSONDecodeError:
        symptoms = {}

    return {
        "id": assessment.id,
        "animal_id": assessment.animal_id,
        "owner_id": assessment.owner_id,
        "symptoms": symptoms,
        "image_path": assessment.image_path,
        "predicted_condition": assessment.predicted_condition,
        "risk_level": assessment.risk_level,
        "confidence": assessment.confidence,
        "recommendation": assessment.recommendation,
        "created_at": assessment.created_at,
    }


def _save_upload(contents: bytes, filename: str | None):
    upload_dir = BASE_DIR / "uploads"
    upload_dir.mkdir(exist_ok=True)
    extension = Path(filename or "").suffix
    stored_name = f"{uuid.uuid4()}{extension}"
    path = upload_dir / stored_name
    path.write_bytes(contents)
    return stored_name


def _predict_skin_image(contents: bytes):
    if model is None:
        raise RuntimeError("Dog skin AI model is not available.")

    image = Image.open(BytesIO(contents)).convert("RGB").resize((224, 224))
    image_array = np.expand_dims(np.asarray(image, dtype=np.float32), axis=0)
    predictions = model.predict(image_array, verbose=0)
    predicted_index = int(np.argmax(predictions[0]))
    predicted_condition = class_names[predicted_index]
    confidence = round(float(predictions[0][predicted_index]) * 100, 2)
    disease_info = get_disease_info(predicted_condition)

    return {
        "predicted_condition": predicted_condition,
        "risk_level": None,
        "confidence": confidence,
        "recommendation": disease_info["vet_warning"],
        "disease_info": disease_info,
    }


@app.post("/animals")
def create_animal(data: AnimalCreateRequest):
    db = SessionLocal()
    try:
        if db.query(User).filter(User.id == data.owner_id).first() is None:
            return {"success": False, "message": "Owner not found."}

        animal = Pet(
            owner_id=data.owner_id,
            name=data.name,
            animal_type=data.species,
            breed=data.breed,
            gender=data.gender,
            age=data.age,
            weight=data.weight,
            temperature=data.temperature,
            photo_path=data.photo_path,
        )
        db.add(animal)
        db.commit()
        db.refresh(animal)
        return {"success": True, "animal": _pet_payload(animal)}
    except Exception as error:
        db.rollback()
        return {"success": False, "message": "Unable to create animal.", "error": str(error)}
    finally:
        db.close()


@app.get("/animal/{animal_id}")
def get_animal(animal_id: int):
    db = SessionLocal()
    try:
        animal = db.query(Pet).filter(Pet.id == animal_id).first()
        if animal is None:
            return {"success": False, "message": "Animal not found."}
        return {"success": True, "animal": _pet_payload(animal)}
    finally:
        db.close()


@app.get("/animals/{user_id}")
def get_animals(user_id: int):
    db = SessionLocal()
    try:
        animals = db.query(Pet).filter(Pet.owner_id == user_id).all()
        return {"success": True, "animals": [_pet_payload(animal) for animal in animals]}
    finally:
        db.close()


@app.post("/assessment")
def create_assessment(data: AssessmentCreateRequest):
    db = SessionLocal()
    try:
        animal = db.query(Pet).filter(
            Pet.id == data.animal_id,
            Pet.owner_id == data.owner_id,
        ).first()
        if animal is None:
            return {"success": False, "message": "Animal not found."}

        symptoms = {
            "appetite": data.appetite,
            "activity_level": data.activity_level,
            "water_intake": data.water_intake,
            "vomiting": data.vomiting,
            "diarrhea": data.diarrhea,
            "coughing": data.coughing,
            "skin_problem": data.skin_problem,
            "eye_discharge": data.eye_discharge,
            **data.symptoms,
        }
        assessment = HealthAssessment(
            animal_id=data.animal_id,
            owner_id=data.owner_id,
            symptoms=json.dumps(symptoms),
            created_at=datetime.now().isoformat(),
        )
        db.add(assessment)
        db.commit()
        db.refresh(assessment)
        return {"success": True, "assessment": _assessment_payload(assessment)}
    except Exception as error:
        db.rollback()
        return {"success": False, "message": "Unable to create assessment.", "error": str(error)}
    finally:
        db.close()


@app.get("/assessment/{animal_id}")
def get_assessments(animal_id: int):
    db = SessionLocal()
    try:
        assessments = db.query(HealthAssessment).filter(
            HealthAssessment.animal_id == animal_id
        ).order_by(HealthAssessment.id.desc()).all()
        return {"success": True, "assessments": [_assessment_payload(item) for item in assessments]}
    finally:
        db.close()


@app.post("/image-predict")
async def image_predict(
    file: UploadFile = File(...),
    owner_id: int | None = Form(None),
    animal_id: int | None = Form(None),
):
    db = SessionLocal()
    try:
        contents = await file.read()
        result = _predict_skin_image(contents)
        stored_name = _save_upload(contents, file.filename)
        if owner_id is not None:
            record = PredictionHistory(
                owner_id=owner_id,
                pet_id=animal_id,
                prediction=result["predicted_condition"],
                confidence=result["confidence"],
                prediction_type="Dog Skin Disease",
                created_at=datetime.now().isoformat(),
            )
            db.add(record)
            db.commit()
        return {"success": True, "image_path": stored_name, **result}
    except Exception as error:
        db.rollback()
        return {"success": False, "message": "Unable to process image.", "error": str(error)}
    finally:
        db.close()


@app.post("/prediction/{assessment_id}")
async def create_prediction(
    assessment_id: int,
    file: UploadFile | None = File(None),
):
    db = SessionLocal()
    try:
        assessment = db.query(HealthAssessment).filter(
            HealthAssessment.id == assessment_id
        ).first()
        if assessment is None:
            return {"success": False, "message": "Assessment not found."}
        if file is None:
            return {"success": False, "message": "A pet image is required for the existing skin model."}

        contents = await file.read()
        result = _predict_skin_image(contents)
        assessment.image_path = _save_upload(contents, file.filename)
        assessment.predicted_condition = result["predicted_condition"]
        assessment.risk_level = result["risk_level"]
        assessment.confidence = result["confidence"]
        assessment.recommendation = result["recommendation"]
        db.commit()
        return {"success": True, "prediction": _assessment_payload(assessment), **result}
    except Exception as error:
        db.rollback()
        return {"success": False, "message": "Unable to create prediction.", "error": str(error)}
    finally:
        db.close()


@app.get("/history/{user_id}")
def get_history(user_id: int):
    result = get_prediction_history(user_id)
    return {"success": result.get("success", False), "history": result.get("history", [])}


@app.get("/reports/{user_id}")
def get_reports(user_id: int):
    result = get_prediction_history(user_id)
    history = result.get("history", [])
    return {
        "success": result.get("success", False),
        "reports": history,
        "count": len(history),
    }