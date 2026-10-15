# VetVision AI Backend

This existing FastAPI service is the backend for the VETCARE Flutter app.

Run it from this directory with:

```powershell
uvicorn main:app --reload
```

The existing model files are preserved in `models/`:

- `vetvision_dog_skin_model.keras`: RGB image input resized to `224x224`; class names come from `class_names.json`.
- `vetvision_urgency_model.pkl`: tabular urgency model; its existing feature order remains in `/urgency`.

Flutter-facing compatibility routes include `/signup`, `/login`, `/animals`, `/animal/{animal_id}`, `/assessment`, `/prediction/{assessment_id}`, `/image-predict`, `/history/{user_id}`, and `/reports/{user_id}`. Existing routes remain available.