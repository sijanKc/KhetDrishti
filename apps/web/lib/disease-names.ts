import type { Language } from "@/lib/i18n";

export interface DiseaseNameEntry {
  en: string;
  ne: string;
}

// Note: These Nepali disease names are DRAFTS that will be verified with an agriculture technician.
export const DISEASE_NAMES: Record<string, DiseaseNameEntry> = {
  "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": {
    en: "Maize Gray leaf spot",
    ne: "मकैको खरानी रङको पात थोप्ले रोग",
  },
  "Corn_(maize)___Common_rust_": {
    en: "Maize Common rust",
    ne: "मकैको सिन्दुरे रोग",
  },
  "Corn_(maize)___Northern_Leaf_Blight": {
    en: "Maize Northern leaf blight",
    ne: "मकैको उत्तरी पात डढुवा",
  },
  "Corn_(maize)___healthy": {
    en: "Maize healthy",
    ne: "मकै स्वस्थ",
  },
  "Potato___Early_blight": {
    en: "Potato Early blight",
    ne: "आलुको अगौटे डढुवा",
  },
  "Potato___Late_blight": {
    en: "Potato Late blight",
    ne: "आलुको पछौटे डढुवा",
  },
  "Potato___healthy": {
    en: "Potato healthy",
    ne: "आलु स्वस्थ",
  },
  "Tomato___Bacterial_spot": {
    en: "Tomato Bacterial spot",
    ne: "गोलभेडाको ब्याक्टेरियाजन्य थोप्ले रोग",
  },
  "Tomato___Early_blight": {
    en: "Tomato Early blight",
    ne: "गोलभेडाको अगौटे डढुवा",
  },
  "Tomato___Late_blight": {
    en: "Tomato Late blight",
    ne: "गोलभेडाको पछौटे डढुवा",
  },
  "Tomato___Leaf_Mold": {
    en: "Tomato Leaf mold",
    ne: "गोलभेडाको पातको ढुसी",
  },
  "Tomato___Septoria_leaf_spot": {
    en: "Tomato Septoria leaf spot",
    ne: "गोलभेडाको सेप्टोरिया पात थोप्ले रोग",
  },
  "Tomato___Spider_mites Two-spotted_spider_mite": {
    en: "Tomato Spider mites",
    ne: "गोलभेडामा माइट (माकुरे कीरा)",
  },
  "Tomato___Target_Spot": {
    en: "Tomato Target spot",
    ne: "गोलभेडाको टार्गेट स्पट रोग",
  },
  "Tomato___Tomato_Yellow_Leaf_Curl_Virus": {
    en: "Tomato Yellow leaf curl virus",
    ne: "गोलभेडाको पात पहेँलो भई खुम्चिने भाइरस",
  },
  "Tomato___Tomato_mosaic_virus": {
    en: "Tomato Mosaic virus",
    ne: "गोलभेडाको मोजाइक भाइरस",
  },
  "Tomato___healthy": {
    en: "Tomato healthy",
    ne: "गोलभेडा स्वस्थ",
  },
};

// Return the readable name for the selected language, or fall back to the raw class code.
export function getDiseaseName(code: string, lang: Language): string {
  return DISEASE_NAMES[code]?.[lang] ?? code;
}
