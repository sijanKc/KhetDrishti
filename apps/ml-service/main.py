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

# Model load: ek palta ma dui output linchha:
# 1280 ota feature (gate ko lagi) ra 17 class ko probability
model = keras.models.load_model("model/model_v1.keras")
gap = next(l for l in model.layers if isinstance(l, keras.layers.GlobalAveragePooling2D))
both = keras.Model(model.input, [gap.output, model.output])

with open("model/class_names.json") as f:
    CLASS_NAMES = json.load(f)   # order training jastai nai hunuparchha

# Gate ko numbers (Colab ma napeko)
gate = np.load("model/gate.npz")
CENTROIDS = gate["centroids"]
W, B = gate["w"], float(gate["b"])
SIM_MIN, OTHER_MAX = float(gate["sim_min"]), float(gate["other_max"])
GREEN_MIN = float(gate["green_min"])

CROP_PREFIX = {
    "potato": "Potato___",
    "tomato": "Tomato___",
    "maize": "Corn_(maize)___",
}

MAX_BYTES = 8 * 1024 * 1024   # 8 MB bhanda thulo photo naline


def green_share(img):
    # Colab ko jastai: pat ko hariyo/pahelo-hariyo rang ko pixel ko hissa (PIL HSV, hue 0-255)
    hsv = np.array(img.resize((224, 224)).convert("HSV")).astype(int)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    return float(((h >= 28) & (h <= 110) & (s >= 60) & (v >= 50)).mean())


@app.get("/health")
def health():
    return {"status": "ok", "classes": len(CLASS_NAMES)}


@app.post("/predict")
async def predict(crop: str, file: UploadFile = File(...)):
    # 1. Crop valid chha ki herne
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

    # 3. Hariyo rang napne, ani 224x224 ma model chalaune
    green = green_share(img)
    small = img.resize((224, 224))
    x = np.expand_dims(np.array(small, dtype="float32"), axis=0)
    feats, probs = both.predict(x, verbose=0)
    f, probs = feats[0], probs[0]

    # 4. GATE: yo photo training pat jasto ho ki?
    fn = f / (np.linalg.norm(f) + 1e-9)
    similarity = float((CENTROIDS @ fn).max())
    other_prob = float(1.0 / (1.0 + np.exp(-(fn @ W + B))))

    if green < GREEN_MIN:
        status = "not_leaf"
    elif similarity >= SIM_MIN and other_prob <= OTHER_MAX:
        status = "accept"
    else:
        status = "needs_expert"

    # 5. Har crop ma model ko kati bharosa chha (crop mismatch ko lagi)
    masses = {
        c: float(sum(probs[i] for i, n in enumerate(CLASS_NAMES) if n.startswith(p)))
        for c, p in CROP_PREFIX.items()
    }
    predicted_crop = max(masses, key=masses.get)
    crop_mismatch = (
        predicted_crop != crop and masses[predicted_crop] >= 0.7 and masses[crop] < 0.3
    )

    # 6. Chhaneko crop bhitra top-3
    idx = [i for i, n in enumerate(CLASS_NAMES) if n.startswith(CROP_PREFIX[crop])]
    sub = probs[idx]
    total = max(float(sub.sum()), 1e-6)
    sub = sub / total
    order = np.argsort(sub)[::-1][:3]

    return {
        "crop": crop,
        "status": status,
        "in_distribution": status == "accept",
        "crop_match": round(masses[crop], 4),
        "similarity": round(similarity, 4),
        "other_prob": round(other_prob, 4),
        "green_share": round(green, 4),
        "predicted_crop": predicted_crop,
        "crop_mismatch": bool(crop_mismatch),
        "top3": [
            {"code": CLASS_NAMES[idx[int(i)]], "confidence": round(float(sub[i]), 4)}
            for i in order
        ],
    }