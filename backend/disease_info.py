DISEASE_INFO = {
    "bacterial dermatosis": {
        "description": (
            "A bacterial skin infection that can cause inflammation, "
            "redness, irritation, crusting, or skin lesions."
        ),
        "common_symptoms": [
            "Red or inflamed skin",
            "Itching or scratching",
            "Small bumps, pustules, or crusts",
            "Hair loss around affected areas",
            "Possible discharge or unpleasant skin odor"
        ],
        "care_steps": [
            "Keep the affected area clean and dry.",
            "Prevent excessive scratching or licking.",
            "Follow veterinary treatment instructions if treatment has been prescribed.",
            "Monitor the affected area for worsening redness, swelling, or discharge."
        ],
        "avoid": [
            "Do not apply human skin medicines without veterinary advice.",
            "Do not squeeze or scratch skin lesions.",
            "Avoid sharing grooming tools between pets until infection is evaluated."
        ],
        "vet_warning": (
            "Consult a veterinarian if the condition is spreading, painful, "
            "producing discharge, or not improving."
        )
    },

    "fungal infection": {
        "description": (
            "A fungal skin infection that may cause circular areas of hair loss, "
            "scaling, redness, itching, or irritated skin."
        ),
        "common_symptoms": [
            "Circular or patchy hair loss",
            "Scaly or flaky skin",
            "Redness or irritation",
            "Itching",
            "Broken hairs around affected areas"
        ],
        "care_steps": [
            "Keep the affected area clean and dry.",
            "Limit close contact with other animals until a veterinarian evaluates the condition.",
            "Wash bedding and grooming items regularly.",
            "Follow antifungal treatment prescribed by a veterinarian."
        ],
        "avoid": [
            "Do not use human antifungal medicines without veterinary advice.",
            "Avoid sharing bedding, brushes, or grooming equipment.",
            "Do not ignore spreading patches of hair loss."
        ],
        "vet_warning": (
            "Veterinary evaluation is important because some fungal infections "
            "can spread to other animals and people."
        )
    },

    "healthy": {
        "description": (
            "The image does not show strong visual signs of the skin conditions "
            "included in the current AI model."
        ),
        "common_symptoms": [
            "No obvious abnormal skin changes detected",
            "Normal-looking coat or skin appearance",
            "No strong visual signs of the model's target conditions"
        ],
        "care_steps": [
            "Continue regular grooming and skin checks.",
            "Maintain a balanced diet and adequate hydration.",
            "Keep bedding and living areas clean.",
            "Continue routine veterinary checkups and preventive care."
        ],
        "avoid": [
            "Do not assume an image result rules out every health problem.",
            "Do not ignore new skin changes or persistent itching."
        ],
        "vet_warning": (
            "If your pet develops persistent itching, redness, hair loss, "
            "swelling, wounds, or other unusual symptoms, consult a veterinarian."
        )
    },

    "hypersensitivity dermatitis": {
        "description": (
            "A skin reaction associated with hypersensitivity or allergic-type "
            "responses. It may cause itching, redness, irritation, and repeated scratching or licking."
        ),
        "common_symptoms": [
            "Intense itching",
            "Red or irritated skin",
            "Frequent scratching or licking",
            "Hair loss caused by scratching",
            "Skin thickening or irritation in recurring areas"
        ],
        "care_steps": [
            "Identify and avoid possible triggers when known.",
            "Keep the skin clean and dry.",
            "Prevent excessive scratching or licking.",
            "Discuss persistent or recurring symptoms with a veterinarian."
        ],
        "avoid": [
            "Do not give human allergy medicines without veterinary advice.",
            "Avoid introducing new shampoos or skin products unnecessarily.",
            "Do not ignore repeated itching or skin irritation."
        ],
        "vet_warning": (
            "Consult a veterinarian if itching is severe, symptoms keep returning, "
            "skin becomes damaged, or your pet develops swelling or breathing difficulty."
        )
    }
}


def get_disease_info(disease_name: str):
    """
    Return information for a predicted disease.
    """
    key = disease_name.strip().lower()

    return DISEASE_INFO.get(
        key,
        {
            "description": "Detailed information is not available for this prediction.",
            "common_symptoms": [],
            "care_steps": [],
            "avoid": [],
            "vet_warning": "Please consult a veterinarian for proper evaluation."
        }
    )