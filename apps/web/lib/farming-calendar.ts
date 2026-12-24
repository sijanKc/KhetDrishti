// DRAFT content from an AI-generated blueprint. Must be verified with NARC / Krishi Diary / local agriculture technicians before the final report.

import { PROVINCES } from "@/lib/nepal-locations";

export const CALENDAR_VERIFIED = false;

export type CalendarZoneId = "himal" | "pahad" | "terai";

export type CalendarPeriodId =
  | "chaitra-baisakh"
  | "jestha-asar"
  | "shrawan-bhadra"
  | "ashwin-kartik"
  | "mangsir-falgun";

export type BsMonthId =
  | "baisakh"
  | "jestha"
  | "asar"
  | "shrawan"
  | "bhadra"
  | "ashwin"
  | "kartik"
  | "mangsir"
  | "poush"
  | "magh"
  | "falgun"
  | "chaitra";

export interface ZoneMeta {
  id: CalendarZoneId;
  labelNe: string;
  labelEn: string;
  altitudeNe: string;
  altitudeEn: string;
}

export interface PeriodMeta {
  id: CalendarPeriodId;
  labelNe: string;
  labelEn: string;
  seasonHeadingNe: string;
  firstMonth: BsMonthId;
}

export interface BsMonthMeta {
  id: BsMonthId;
  labelNe: string;
  labelEn: string;
  periodId: CalendarPeriodId;
}

export interface CalendarPeriodEntry {
  plant?: readonly string[];
  harvest?: readonly string[];
  avoid?: readonly string[];
  // Special dormant layout fields used by Himal period 5
  dormantStatus?: string;
  thingsToDo?: readonly string[];
}

export const ZONES: readonly ZoneMeta[] = [
  {
    id: "himal",
    labelNe: "हिमाली",
    labelEn: "Mountain / High-Hill",
    altitudeNe: "२५०० मि. भन्दा माथि",
    altitudeEn: "Above ~2,500 m",
  },
  {
    id: "pahad",
    labelNe: "पहाडी",
    labelEn: "Mid-Hill",
    altitudeNe: "५०० देखि २५०० मि. सम्म",
    altitudeEn: "500 to 2,500 m",
  },
  {
    id: "terai",
    labelNe: "तराई तथा भित्री मधेश",
    labelEn: "Terai & Inner Terai",
    altitudeNe: "६० देखि ५०० मि. सम्म",
    altitudeEn: "60 to 500 m",
  },
];

export const ZONE_BY_ID: Record<CalendarZoneId, ZoneMeta> = {
  himal: ZONES[0],
  pahad: ZONES[1],
  terai: ZONES[2],
};

export const PERIODS: readonly PeriodMeta[] = [
  {
    id: "chaitra-baisakh",
    labelNe: "चैत – वैशाख",
    labelEn: "Chaitra-Baisakh",
    seasonHeadingNe: "वसन्त ऋतु (चैत - वैशाख | Mid-March – Mid-May)",
    firstMonth: "chaitra",
  },
  {
    id: "jestha-asar",
    labelNe: "जेठ – असार",
    labelEn: "Jestha-Asar",
    seasonHeadingNe: "ग्रीष्म ऋतु (जेठ - असार | Mid-May – Mid-July)",
    firstMonth: "jestha",
  },
  {
    id: "shrawan-bhadra",
    labelNe: "साउन – भदौ",
    labelEn: "Shrawan-Bhadra",
    seasonHeadingNe: "वर्षा ऋतु (साउन - भदौ | Mid-July – Mid-September)",
    firstMonth: "shrawan",
  },
  {
    id: "ashwin-kartik",
    labelNe: "असोज – कात्तिक",
    labelEn: "Ashwin-Kartik",
    seasonHeadingNe: "शरद ऋतु (असोज - कात्तिक | Mid-September – Mid-November)",
    firstMonth: "ashwin",
  },
  {
    id: "mangsir-falgun",
    labelNe: "मंसिर – पुस – माघ – फागुन",
    labelEn: "Mangsir-Poush-Magh-Falgun",
    seasonHeadingNe:
      "हेमन्त र शिशिर ऋतु (मंसिर - पुस - माघ - फागुन | Mid-November – Mid-March)",
    firstMonth: "mangsir",
  },
];

export const PERIOD_BY_ID: Record<CalendarPeriodId, PeriodMeta> = {
  "chaitra-baisakh": PERIODS[0],
  "jestha-asar": PERIODS[1],
  "shrawan-bhadra": PERIODS[2],
  "ashwin-kartik": PERIODS[3],
  "mangsir-falgun": PERIODS[4],
};

export const BS_MONTHS: readonly BsMonthMeta[] = [
  { id: "baisakh", labelNe: "वैशाख", labelEn: "Baisakh", periodId: "chaitra-baisakh" },
  { id: "jestha", labelNe: "जेठ", labelEn: "Jestha", periodId: "jestha-asar" },
  { id: "asar", labelNe: "असार", labelEn: "Asar", periodId: "jestha-asar" },
  { id: "shrawan", labelNe: "साउन", labelEn: "Shrawan", periodId: "shrawan-bhadra" },
  { id: "bhadra", labelNe: "भदौ", labelEn: "Bhadra", periodId: "shrawan-bhadra" },
  { id: "ashwin", labelNe: "असोज", labelEn: "Ashwin", periodId: "ashwin-kartik" },
  { id: "kartik", labelNe: "कात्तिक", labelEn: "Kartik", periodId: "ashwin-kartik" },
  { id: "mangsir", labelNe: "मंसिर", labelEn: "Mangsir", periodId: "mangsir-falgun" },
  { id: "poush", labelNe: "पुस", labelEn: "Poush", periodId: "mangsir-falgun" },
  { id: "magh", labelNe: "माघ", labelEn: "Magh", periodId: "mangsir-falgun" },
  { id: "falgun", labelNe: "फागुन", labelEn: "Falgun", periodId: "mangsir-falgun" },
  { id: "chaitra", labelNe: "चैत", labelEn: "Chaitra", periodId: "chaitra-baisakh" },
];

export const BS_MONTH_BY_ID: Record<BsMonthId, BsMonthMeta> = {
  baisakh: BS_MONTHS[0],
  jestha: BS_MONTHS[1],
  asar: BS_MONTHS[2],
  shrawan: BS_MONTHS[3],
  bhadra: BS_MONTHS[4],
  ashwin: BS_MONTHS[5],
  kartik: BS_MONTHS[6],
  mangsir: BS_MONTHS[7],
  poush: BS_MONTHS[8],
  magh: BS_MONTHS[9],
  falgun: BS_MONTHS[10],
  chaitra: BS_MONTHS[11],
};

export const MONTH_TO_PERIOD: Record<BsMonthId, CalendarPeriodId> = {
  baisakh: "chaitra-baisakh",
  jestha: "jestha-asar",
  asar: "jestha-asar",
  shrawan: "shrawan-bhadra",
  bhadra: "shrawan-bhadra",
  ashwin: "ashwin-kartik",
  kartik: "ashwin-kartik",
  mangsir: "mangsir-falgun",
  poush: "mangsir-falgun",
  magh: "mangsir-falgun",
  falgun: "mangsir-falgun",
  chaitra: "chaitra-baisakh",
};

// Months ordered by Gregorian month index (0=Jan .. 11=Dec) starting on the 15th.
const BS_FROM_15TH: readonly BsMonthId[] = [
  "magh", // Jan 15+
  "falgun", // Feb 15+
  "chaitra", // Mar 15+
  "baisakh", // Apr 15+
  "jestha", // May 15+
  "asar", // Jun 15+
  "shrawan", // Jul 15+
  "bhadra", // Aug 15+
  "ashwin", // Sep 15+
  "kartik", // Oct 15+
  "mangsir", // Nov 15+
  "poush", // Dec 15+
];

// Approximate current BS month using the 15th of each Gregorian month as the boundary.
// This estimate may be a day or two off near month boundaries; the user can pick any month.
export function estimateBsMonth(date: Date = new Date()): BsMonthId {
  let monthIndex = date.getMonth();
  let day = date.getDate();

  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kathmandu",
      month: "numeric",
      day: "numeric",
    }).formatToParts(date);

    const monthPart = parts.find((part) => part.type === "month")?.value;
    const dayPart = parts.find((part) => part.type === "day")?.value;
    if (monthPart && dayPart) {
      monthIndex = Number(monthPart) - 1;
      day = Number(dayPart);
    }
  } catch {
    // Fall back to the runtime Date methods if Intl timeZone formatting is unavailable.
  }

  if (day >= 15) {
    return BS_FROM_15TH[monthIndex];
  }
  const previousIndex = (monthIndex + 11) % 12;
  return BS_FROM_15TH[previousIndex];
}

export function getNextPeriodId(current: CalendarPeriodId): CalendarPeriodId {
  const index = PERIODS.findIndex((period) => period.id === current);
  if (index === -1) {
    return PERIODS[0].id;
  }
  return PERIODS[(index + 1) % PERIODS.length].id;
}

// District-to-zone mapping matching PROVINCES in lib/nepal-locations.ts
export const HIMAL_DISTRICTS: readonly string[] = [
  "Taplejung",
  "Sankhuwasabha",
  "Solukhumbu",
  "Dolakha",
  "Sindhupalchok",
  "Rasuwa",
  "Manang",
  "Mustang",
  "Gorkha",
  "Dolpa",
  "Humla",
  "Jumla",
  "Mugu",
  "Kalikot",
  "Bajura",
  "Bajhang",
  "Darchula",
];

export const PAHAD_DISTRICTS: readonly string[] = [
  "Ilam",
  "Panchthar",
  "Dhankuta",
  "Terhathum",
  "Bhojpur",
  "Khotang",
  "Okhaldhunga",
  "Kathmandu",
  "Lalitpur",
  "Bhaktapur",
  "Kavrepalanchok",
  "Dhading",
  "Nuwakot",
  "Ramechhap",
  "Kaski",
  "Syangja",
  "Tanahun",
  "Lamjung",
  "Parbat",
  "Baglung",
  "Myagdi",
  "Palpa",
  "Gulmi",
  "Arghakhanchi",
  "Pyuthan",
  "Rolpa",
  "Eastern Rukum",
  "Salyan",
  "Jajarkot",
  "Dailekh",
  "Western Rukum",
  "Doti",
  "Achham",
  "Baitadi",
  "Dadeldhura",
];

export const TERAI_DISTRICTS: readonly string[] = [
  "Jhapa",
  "Morang",
  "Sunsari",
  "Udayapur",
  "Saptari",
  "Siraha",
  "Dhanusha",
  "Mahottari",
  "Sarlahi",
  "Rautahat",
  "Bara",
  "Parsa",
  "Chitwan",
  "Makwanpur",
  "Nawalpur",
  "Parasi",
  "Rupandehi",
  "Kapilvastu",
  "Dang",
  "Banke",
  "Bardiya",
  "Surkhet",
  "Kailali",
  "Kanchanpur",
];

// Sindhuli is missing from docs/farming-calendar-source.md, so its default zone is unverified.
export const UNVERIFIED_ZONE_DISTRICTS: readonly string[] = ["Sindhuli"];

// Multi-zone districts that span river valleys (besi) to high hills (lek), plus unverified Sindhuli.
export const MULTI_ZONE_DISTRICTS: readonly string[] = [
  "Dhading",
  "Gorkha",
  "Sindhupalchok",
  "Makwanpur",
  "Udayapur",
  "Sindhuli",
];

const MULTI_ZONE_SET = new Set<string>(MULTI_ZONE_DISTRICTS);
const DISTRICT_ZONE_MAP = new Map<string, CalendarZoneId>();

for (const district of HIMAL_DISTRICTS) {
  DISTRICT_ZONE_MAP.set(district, "himal");
}
for (const district of PAHAD_DISTRICTS) {
  DISTRICT_ZONE_MAP.set(district, "pahad");
}
for (const district of TERAI_DISTRICTS) {
  DISTRICT_ZONE_MAP.set(district, "terai");
}

export function getDistrictZoneInfo(district: string): {
  isMultiZone: boolean;
  defaultZone: CalendarZoneId | null;
} {
  if (!district) {
    return { isMultiZone: false, defaultZone: null };
  }
  if (MULTI_ZONE_SET.has(district)) {
    return { isMultiZone: true, defaultZone: null };
  }
  return {
    isMultiZone: false,
    defaultZone: DISTRICT_ZONE_MAP.get(district) ?? null,
  };
}

// Sanity check verifying the 3 zone lists plus Sindhuli cover all 77 districts in PROVINCES once.
export function assertDistrictZoneCoverage(): void {
  const allProvinceDistricts = Object.values(PROVINCES).flat();
  const mappedDistricts = [
    ...HIMAL_DISTRICTS,
    ...PAHAD_DISTRICTS,
    ...TERAI_DISTRICTS,
    ...UNVERIFIED_ZONE_DISTRICTS,
  ];

  const counts = new Map<string, number>();
  for (const district of mappedDistricts) {
    counts.set(district, (counts.get(district) ?? 0) + 1);
  }

  const duplicates = [...counts.entries()]
    .filter(([, count]) => count > 1)
    .map(([district]) => district);
  if (duplicates.length > 0) {
    throw new Error(
      `Duplicate districts in farming-calendar zone mapping: ${duplicates.join(", ")}`
    );
  }

  const provinceSet = new Set(allProvinceDistricts);
  const mappedSet = new Set(mappedDistricts);

  const missing = allProvinceDistricts.filter((d) => !mappedSet.has(d));
  const extra = mappedDistricts.filter((d) => !provinceSet.has(d));

  if (allProvinceDistricts.length !== 77 || missing.length > 0 || extra.length > 0) {
    throw new Error(
      `District zone mapping mismatch. total=${allProvinceDistricts.length}, missing=[${missing.join(", ")}], extra=[${extra.join(", ")}]`
    );
  }
}

if (process.env.NODE_ENV !== "production") {
  assertDistrictZoneCoverage();
}

// Exact Nepali calendar content from docs/farming-calendar-source.md (unmodified).
export const FARMING_CALENDAR: Record<
  CalendarZoneId,
  Record<CalendarPeriodId, CalendarPeriodEntry>
> = {
  terai: {
    "chaitra-baisakh": {
      plant: [
        "चैते धान रोप्ने",
        "मकै छर्ने",
        "भिन्डी, करेला, लौका, घिरौँला, फर्सी र काँक्रो लगाउने।",
        "उखु र केरा रोप्ने।",
      ],
      harvest: ["गहुँ, मुसुरो, तोरी, आलु, प्याज र लसुन भित्र्याउने।"],
      avoid: ["चिसो मन पराउने काउली, बन्दा र केराउ खुल्ला खेतमा नलगाउने (गर्मीले डढ्छ)।"],
    },
    "jestha-asar": {
      plant: [
        "मुख्य वर्षे धानको ब्याड राख्ने (जेठ) र रोपाइँ गर्ने (असार)।",
        "बोडी, सिमी, परवल र वर्षे तरकारी लगाउने।",
      ],
      harvest: ["चैते धान, वसन्ते मकै, आँप, लिची र कटहर टिप्ने।"],
      avoid: ["पानी जम्ने खेतमा आलु, प्याज वा लसुन नलगाउने (कुहिन्छ)।"],
    },
    "shrawan-bhadra": {
      plant: [
        "ढिलो रोपाइँ हुने धान सार्ने।",
        "अगौटे हिउँदे तरकारी (काउली, बन्दा, ब्रोकाउली) को नर्सरी राख्ने।",
        "भदौमा रायोको साग, मुला र गाजर छर्ने।",
      ],
      harvest: ["भदैया मकै, जुट (सनपाट), भिन्डी र घिरौँला।"],
      avoid: ["बाढी र डुबानको जोखिम हुने भएकाले तल्लो खेतमा तरकारी नलगाउने।"],
    },
    "ashwin-kartik": {
      plant: [
        "हिउँदे खेतीको मुख्य सिजन।",
        "आलु रोप्ने",
        "तोरी छर्ने",
        "गहुँ छर्ने (कात्तिक)",
        "मुसुरो, चना, केराउ, लसुन, प्याज, काउली, बन्दा र गोलभेँडा लगाउने।",
      ],
      harvest: ["मुख्य वर्षे धान काट्ने (कात्तिक) र अदुवा/बेसार खन्ने।"],
      avoid: [
        "चिसो बढ्दै जाने भएकाले भिन्डी, करेला र लौकाको नयाँ बीउ नछर्ने (उम्रिँदैन वा फल्दैन)।",
      ],
    },
    "mangsir-falgun": {
      plant: [
        "मंसिरमा ढिलो गहुँ र मकै (हिउँदे मकै) छर्ने।",
        "माघ–फागुनमा चैते धानको ब्याड राख्ने, तरबुजा, काँक्रो, करेला, फर्सी र भिन्डी रोप्ने।",
      ],
      harvest: [
        "उखु काट्ने",
        "आलु खन्ने",
        "तोरी, काउली, बन्दा, गोलभेँडा र केराउ टिप्ने।",
      ],
      avoid: [
        "पुस–माघको शीतलहर (Cold wave) मा आलु र गोलभेँडालाई सिँचाइ नगरी नछोड्ने (डढुवा लाग्छ)।",
      ],
    },
  },
  pahad: {
    "chaitra-baisakh": {
      plant: [
        "वर्षे मकै छर्ने मुख्य समय।",
        "गोलभेँडा, खुर्सानी, भन्टा र सिमीको बेर्ना सार्ने।",
        "अदुवा र बेसार रोप्ने।",
      ],
      harvest: ["गहुँ, जौ र हिउँदे आलु खन्ने।"],
      avoid: [
        "असिना र खडेरी पर्ने समय भएकाले मलजल नपुगेको ठाउँमा नर्सरी नराख्ने।",
      ],
    },
    "jestha-asar": {
      plant: [
        "खेतमा धान रोपाइँ गर्ने।",
        "बारीमा मकैभित्र कोदो रोप्ने, भटमास, मास र बोडी छर्ने।",
        "अलैँची र चिया रोप्ने।",
      ],
      harvest: ["आरु, आरुबखडा, नास्पाती र चैते मकै थन्क्याउने।"],
      avoid: [
        "अत्यधिक वर्षा हुने भएकाले नर्सरीमा पानी जम्न नदिने; गोलभेँडा खुल्ला आकाशमुनि नरोप्ने (डढुवा रोग लाग्छ)।",
      ],
    },
    "shrawan-bhadra": {
      plant: [
        "कोदो रोपाइँ सक्ने।",
        "हिउँदे काउली, बन्दा, रायोको साग, मुला र गाजरको बीउ छर्ने/बेर्ना सार्ने।",
      ],
      harvest: ["वर्षे मकै भाँच्ने", "काँक्रो, करेला र सिमी टिप्ने।"],
      avoid: ["भिरालो जमिनमा खनजोत नगर्ने (पहिरो र भू-क्षयको डर हुन्छ)।"],
    },
    "ashwin-kartik": {
      plant: ["गहुँ, जौ, तोरी, केराउ, आलु, लसुन, प्याज र हिउँदे सागसब्जी लगाउने।"],
      harvest: [
        "धान, कोदो, भटमास, मास र अदुवा भित्र्याउने।",
        "सुन्तला टिप्न सुरु गर्ने।",
      ],
      avoid: ["सिँचाइ नभएको सुख्खा बारीमा गहुँ ढिलो नछर्ने (चिस्यान सुक्छ)।"],
    },
    "mangsir-falgun": {
      plant: [
        "मंसिर–पुसमा खासै नयाँ बाली नलगाउने (थन्क्याउने समय)।",
        "माघ–फागुनमा प्लास्टिक टनेलभित्र गोलभेँडा, खुर्सानी, काँक्रो र करेलाको नर्सरी राख्ने।",
        "सुन्तला, कागती, नास्पाती र किवीको काँटछाँट (Pruning) गर्ने।",
      ],
      harvest: ["सुन्तला, जुनार, किवी, तरुल, सखरखण्ड र हिउँदे तरकारी भित्र्याउने।"],
      avoid: ["पुस–माघको तुषारोमा खुल्ला बारीमा बेर्ना नसार्ने।"],
    },
  },
  himal: {
    "chaitra-baisakh": {
      plant: [
        "हिउँ पग्लिएपछि खेती सुरु हुने मुख्य समय।",
        "आलु, उवा, जौ, फापर र स्याउका नयाँ बिरुवा रोप्ने।",
        "काउली र बन्दा लगाउने।",
      ],
      avoid: [
        "तुषारो (Frost) पूर्ण रूपमा नरोकिँदै काँक्रो वा गोलभेँडा खुल्ला ठाउँमा नरोप्ने।",
      ],
    },
    "jestha-asar": {
      plant: [
        "लेकाली काउली, बन्दा, मुला, साग र सिमी लगाउने।",
        "जुम्ला जस्ता उच्च स्थानमा मार्सी धान रोप्ने।",
      ],
      avoid: ["नयाँ बिरुवामा गोडमेल गर्दा जरा नहल्लाउने।"],
    },
    "shrawan-bhadra": {
      plant: [
        "तिते/मिठे फापर छर्ने (भदौ)",
        "रायोको साग र चिसो सहने सागपात लगाउने।",
      ],
      harvest: ["वर्षे आलु खन्ने", "उवा र जौ काट्ने।"],
      avoid: ["भदौको अन्त्यतिर पालेर जाने बाली (गर्मी बाली) नलगाउने।"],
    },
    "ashwin-kartik": {
      plant: [
        "हिउँदमा हिउँले छोप्ने भएकाले कात्तिकमा जौ, उवा र गहुँ छरेर छोड्ने (हिउँ पग्लिएपछि उम्रिन्छ)।",
      ],
      harvest: ["स्याउ टिप्ने मुख्य सिजन, फापर, सिमी र चिनो/कागुनो भित्र्याउने।"],
      avoid: ["जाडो सुरु हुने भएकाले नयाँ तरकारी नलगाउने।"],
    },
    "mangsir-falgun": {
      dormantStatus:
        "अत्यधिक हिमपात र चिसो हुने भएकाले खेतबारी बाँझो (Dormant) रहन्छ।",
      thingsToDo: [
        "स्याउ, ओखर र आरुका बोटको काँटछाँट गर्ने",
        "कम्पोस्ट मल तयार पार्ने",
        "फागुनको अन्त्यतिर ग्रीनहाउस (Greenhouse) भित्र सागपातको नर्सरी राख्ने।",
      ],
      avoid: ["खुल्ला जमिनमा कुनै पनि बीउ नछर्ने।"],
    },
  },
};
