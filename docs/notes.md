# Notes

## Model v1
- Dataset: PlantVillage (color), 17 class (Potato 3, Tomato 10, Corn 4), 24164 photo
- Model: MobileNetV2 (transfer learning, frozen base), 5 epoch
- Validation accuracy: 91.8%
- Kamjor class: Tomato Early blight (recall 0.615), Corn Gray leaf spot (0.770),
  Tomato mosaic virus (0.765), Tomato Target spot (0.789)
- Note: lab photo ko number ho, real khet ko photo ma kam huncha

## Real photo test (13 Dec)
- Healthy tomato leaf (web photo) -> model: Tomato Late blight 95.9% (GALAT)
- Karan: lab-only training, "Not a leaf/Other" class chhaina
- Sudhar: real photo thapne, Other class, threshold