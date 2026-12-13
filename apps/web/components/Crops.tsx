"use client";

import { useLanguage } from "@/components/LanguageProvider";

// Minimal handcrafted SVGs for Potato, Tomato, and Maize (no stock photos or emojis).
export function CropIllustration({ id }: { id: "potato" | "tomato" | "maize" }) {
  if (id === "potato") {
    return (
      <svg aria-hidden="true" viewBox="0 0 48 48" className="h-11 w-11">
        <ellipse
          cx="25"
          cy="28"
          rx="15"
          ry="11"
          fill="#DCFCE7"
          stroke="#14532D"
          strokeWidth="2.2"
        />
        <circle cx="19" cy="26" r="1.4" fill="#14532D" />
        <circle cx="29" cy="31" r="1.4" fill="#14532D" />
        <path
          d="M20 17 C20 11 26 9 30 10 C29 14 25 17 20 17 Z"
          fill="#DCFCE7"
          stroke="#14532D"
          strokeWidth="2"
        />
      </svg>
    );
  }

  if (id === "tomato") {
    return (
      <svg aria-hidden="true" viewBox="0 0 48 48" className="h-11 w-11">
        <circle
          cx="24"
          cy="27"
          r="13"
          fill="#DCFCE7"
          stroke="#14532D"
          strokeWidth="2.2"
        />
        <path
          d="M24 14 L24 8 M24 14 L18 11 M24 14 L30 11"
          stroke="#14532D"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="29" cy="23" r="1.6" fill="#B91C1C" opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-11 w-11">
      <path
        d="M24 8 C30 14 31 28 24 38 C17 28 18 14 24 8 Z"
        fill="#DCFCE7"
        stroke="#14532D"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M15 24 C17 34 21 38 24 40 C27 38 31 34 33 24"
        fill="none"
        stroke="#14532D"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M20 18 H28 M19 24 H29 M20 30 H28"
        stroke="#14532D"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Displays the three crops supported in the first phase: Potato, Tomato, and Maize.
export function Crops() {
  const { t } = useLanguage();

  return (
    <section id="crops" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.crops.title}
          </h2>
          <p className="mt-2 text-base text-stone-600 sm:text-lg">
            {t.crops.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {t.crops.items.map((crop) => (
            <div
              key={crop.id}
              className="rounded-xl border border-stone-200 bg-white p-6 transition-colors hover:border-forest/40"
            >
              <div className="flex items-center gap-4">
                <CropIllustration id={crop.id} />
                <div>
                  <h3 className="text-xl font-bold text-stone-900">
                    {crop.name}
                  </h3>
                  <p className="text-sm font-medium text-forest">
                    {crop.englishName}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-base leading-relaxed text-stone-700">
                {crop.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
