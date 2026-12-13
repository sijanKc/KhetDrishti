import io
import json
import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import keras

app = FastAPI(title="KhetDrishti ML Service")

# Browser (Next.js, localhost:3000) le yo API call garna dine
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Server start huda ek palta model ra class naam load garne
model = keras.models.load_model("model/model_v1.keras")
with open("model/class_names.json") as f:
    CLASS_NAMES = json.load(f)   # order training jastai nai hunuparchha

# Kun crop ko class ko naam kun prefix le suru hunchha
CROP_PREFIX = {
    "potato": "Potato___",
    "tomato": "Tomato___",
    "maize": "Corn_(maize)___",
}

MAX_BYTES = 8 * 1024 * 1024   # 8 MB bhanda thulo photo naline


@app.get("/health")
def health():
    return {"status": "ok", "classes": len(CLASS_NAMES)}


@app.post("/predict")
async def predict(crop: str, file: UploadFile = File(...)):
    # 1. Crop valid chha ki herne (Tomato, tomato dubai chalchha)
    crop = crop.strip().lower()
    if crop not in CROP_PREFIX:
        raise HTTPException(status_code=400, detail="crop: potato, tomato ya maize hunuparchha")

    # 2. Photo padhne
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=400, detail="Photo 8 MB bhanda sano hunuparchha")
    try:
        img = Image.open(io.BytesIO(data)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Valid image file pathaunus")

    # 3. Resize 224x224 (preprocess_input model bhitra nai chha, /255 nagarne)
    img = img.resize((224, 224))
    x = np.expand_dims(np.array(img, dtype="float32"), axis=0)

    # 4. Predict
    probs = model.predict(x, verbose=0)[0]

    # 5. Chhaneko crop ko class matra rakhne
    idx = [i for i, c in enumerate(CLASS_NAMES) if c.startswith(CROP_PREFIX[crop])]
    sub = probs[idx]
    total = max(float(sub.sum()), 1e-6)   # crop_match: yo crop ma model ko kati bharosa
    sub = sub / total                     # yo crop bhitra 100% ma milaune

    order = np.argsort(sub)[::-1][:3]
    return {
        "crop": crop,
        "crop_match": round(total, 4),
        "top3": [
            {"code": CLASS_NAMES[idx[int(i)]], "confidence": round(float(sub[i]), 4)}
            for i in order
        ],
    }