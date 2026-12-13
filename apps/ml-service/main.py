import io
import json
import numpy as np
from fastapi import FastAPI, File, UploadFile, HTTPException
from PIL import Image
import keras

app = FastAPI(title="KhetDrishti ML Service")

# Server start huda ek palta model ra class naam load garne
model = keras.models.load_model("model/model_v1.keras")
with open("model/class_names.json") as f:
    CLASS_NAMES = json.load(f)   # order training jastai nai hunuparchha


@app.get("/health")
def health():
    return {"status": "ok", "classes": len(CLASS_NAMES)}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    # 1. Photo padhne
    try:
        data = await file.read()
        img = Image.open(io.BytesIO(data)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Valid image file pathaunus")

    # 2. 224x224 ma resize (preprocess_input model bhitra nai chha, /255 nagarne)
    img = img.resize((224, 224))
    x = np.expand_dims(np.array(img, dtype="float32"), axis=0)

    # 3. Predict ra top-3
    probs = model.predict(x, verbose=0)[0]
    top3 = np.argsort(probs)[::-1][:3]

    return {
        "top3": [
            {"code": CLASS_NAMES[int(i)], "confidence": round(float(probs[i]), 4)}
            for i in top3
        ]
    }