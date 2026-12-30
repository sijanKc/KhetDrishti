# KhetDrishti (खेतदृष्टि)

Crop disease identification for Nepali farmers: take a leaf photo, get the likely disease.
BCA final-year project (Tribhuvan University).

> **Status: early prototype.** Treatment advice, fertilizer calculator, login backend and
> expert review are not built yet.

## What works now

- Landing, login, register and forgot-password pages (frontend only, Nepali/English)
- `/scan` page: choose a crop (potato, tomato, maize), upload a leaf photo, see the model's
  top-3 estimate. A warning appears when the system is not sure.
- ML service (FastAPI) serving model v1

## Model v1

- MobileNetV2 (transfer learning), trained on PlantVillage (color), 17 classes
  (Potato 3, Tomato 10, Maize 4), 24,164 photos
- Validation accuracy on PlantVillage photos: 91.8%
- **Limitation:** PlantVillage photos are taken in a lab. On real photos the model made
  wrong, confident predictions (for example a healthy tomato leaf predicted as Late blight).
  Do not rely on it for real farm decisions. Real-photo testing and retraining are planned.

## Project structure

```
apps/
  web/          Next.js (TypeScript, Tailwind) frontend
  ml-service/   FastAPI service (/health, /predict)
ml/             Trained model and class names
docs/           Notes and test results
img/            Logo
```

## Run locally

### 1. ML service (Python 3.13)

```
cd apps/ml-service
py -3.13 -m venv venv
venv\Scripts\Activate.ps1
pip install tensorflow==2.22.1 keras==3.15.1 fastapi uvicorn pillow python-multipart numpy
python -c "import tensorflow as tf; print(tf.__version__)"
uvicorn main:app --reload
```

If TensorFlow fails to import on native Windows with a DLL initialization error,
run the ML service in WSL 2 instead. In Ubuntu, install the Python venv support
and run the service from the project folder mounted under `/mnt/c`:

```
sudo apt update
sudo apt install -y python3-pip python3.12-venv
cd /mnt/c/path/to/project/apps/ml-service
python3 -m venv .venv
source .venv/bin/activate
pip install tensorflow==2.22.1 keras==3.15.1 fastapi uvicorn pillow python-multipart numpy
python -c "import tensorflow as tf; print(tf.__version__)"
uvicorn main:app --host 0.0.0.0 --reload
```

Replace `/mnt/c/path/to/project` with the mounted location of your Windows
checkout. WSL 2 forwards the service on port 8000 to Windows localhost.

The model files must be in `apps/ml-service/model/` (`model_v1.keras`, `class_names.json`).
Check: http://127.0.0.1:8000/health

### 2. Web app (Node.js LTS)

```
cd apps/web
copy .env.example .env.local
npm install
npm run dev
```

Set `NEXT_PUBLIC_ML_URL=http://127.0.0.1:8000` in `.env.local`.
Open http://localhost:3000/scan

## Data

PlantVillage dataset (Hughes and Salathe, 2015). The dataset license and citation should be
checked and added before the final report.

## Disclaimer

The output of this system is for guidance only. Consult a Krishi Gyan Kendra or an
agriculture technician before using any pesticide or fertilizer.
