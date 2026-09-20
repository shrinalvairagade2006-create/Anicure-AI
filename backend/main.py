
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import os
import shutil
import json
import numpy as np
import tensorflow as tf
import joblib
import pandas as pd

from PIL import Image


# =========================================================
# FastAPI App
# =========================================================

app = FastAPI(
    title="VetVision AI API",
    description="Backend API for VetVision AI veterinary healthcare application",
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
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# Paths
# =========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "vetvision_dog_skin_model.keras"
)

CLASS_PATH = os.path.join(
    BASE_DIR,
    "models",
    "class_names.json"
)

URGENCY_MODEL_PATH = os.path.join(
    BASE_DIR,
    "models",
    "vetvision_urgency_model.pkl"
)

URGENCY_CLASS_PATH = os.path.join(
    BASE_DIR,
    "models",
    "urgency_classes.json"
)


# =========================================================
# Load Dog Skin AI Model
# =========================================================

print("Loading VetVision Dog Skin AI model...")

model = tf.keras.models.load_model(MODEL_PATH)

with open(CLASS_PATH, "r") as f:
    class_names = json.load(f)

print("Dog Skin Model loaded successfully!")
print("Dog Skin Classes:", class_names)


# =========================================================
# Load Urgency AI Model
# =========================================================

print("Loading VetVision Pet Urgency AI model...")

urgency_model = joblib.load(URGENCY_MODEL_PATH)

with open(URGENCY_CLASS_PATH, "r") as f:
    urgency_classes = json.load(f)

print("Pet Urgency Model loaded successfully!")
print("Urgency Classes:", urgency_classes)


# =========================================================
# Urgency Request Schema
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


# =========================================================
# Home
# =========================================================

@app.get("/")
def home():
    return {
        "message": "VetVision AI Backend is running successfully!"
    }


# =========================================================
# Health Check
# =========================================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "VetVision AI Backend",
        "dog_skin_model_loaded": True,
        "urgency_model_loaded": True
    }


# =========================================================
# Upload Image
# =========================================================

@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):

    upload_folder = os.path.join(BASE_DIR, "uploads")

    os.makedirs(upload_folder, exist_ok=True)

    file_path = os.path.join(
        upload_folder,
        file.filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            file.file,
            buffer
        )

    return {
        "message": "Image uploaded successfully",
        "filename": file.filename
    }


# =========================================================
# Dog Skin Disease Prediction
# =========================================================

@app.post("/predict")
async def predict_disease(
    file: UploadFile = File(...)
):

    try:

        image = Image.open(
            file.file
        ).convert("RGB")

        image = image.resize(
            (224, 224)
        )

        image_array = np.array(image)

        image_array = np.expand_dims(
            image_array,
            axis=0
        )

        predictions = model.predict(
            image_array,
            verbose=0
        )

        predicted_index = int(
            np.argmax(predictions[0])
        )

        predicted_class = class_names[
            predicted_index
        ]

        confidence = float(
            predictions[0][predicted_index]
        )

        return {
            "prediction": predicted_class,
            "confidence": round(
                confidence * 100,
                2
            ),
            "message": "AI prediction generated successfully"
        }

    except Exception as e:

        return {
            "error": str(e),
            "message": "Unable to process image"
        }


# =========================================================
# Pet Urgency Screening
# =========================================================

@app.post("/urgency")
async def predict_urgency(
    data: UrgencyRequest
):

    try:

        input_data = data.model_dump()

        input_data["has_emergency_sign"] = int(
            input_data["emergency_signs"] != "None reported"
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

        probabilities = urgency_model.predict_proba(
            input_df
        )

        predicted_class = str(
            prediction[0]
        )

        predicted_index = int(
            np.argmax(probabilities[0])
        )

        confidence = float(
            probabilities[0][predicted_index]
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
            "error": str(e),
            "message": "Unable to process urgency assessment"
        }