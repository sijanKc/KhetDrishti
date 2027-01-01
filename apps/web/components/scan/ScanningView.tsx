"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { CameraCornerBrackets } from "@/components/scan/PhotoFrame";

interface ScanningViewProps {
  previewUrl: string | null;
}

// Loading state showing the user's photo inside the camera frame with a green scan line
// and friendly rotating messages. Falls back to a plain spinner when prefers-reduced-motion is set.
export function ScanningView({ previewUrl }: ScanningViewProps) {
  const { t } = useLanguage();
  const st = t.scan;
  const messages = st.scanningMessages;

  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % messages.length);
    }, 2000);
    return () => window.clearInterval(id);
  }, [messages.length]);

  const currentMessage = messages[messageIndex] ?? st.loadingText;

  return (
    <div className="space-y-5">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border-2 border-forest/40 bg-stone-900/5">
        {previewUrl && (
          <Image
            src={previewUrl}
            alt={st.previewAlt}
            width={640}
            height={480}
            unoptimized
            className="h-full w-full object-cover opacity-90"
          />
        )}

        {/* Soft mint tint over photo while checking */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-forest/15"
        />

        <CameraCornerBrackets />

        {/* Animated green horizontal scan line (hidden under prefers-reduced-motion) */}
        <div aria-hidden="true" className="scan-line pointer-events-none" />
      </div>

      {/* Friendly rotating status text with plain spinner fallback for reduced motion */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-1.5 rounded-[20px] border border-forest/20 bg-mint-soft px-5 py-4 text-center"
      >
        <div className="flex items-center justify-center gap-2.5 text-lg font-bold text-forest">
          <span className="scan-reduced-spinner" aria-hidden="true">
            <Loader2 className="h-5 w-5" />
          </span>
          <span>{currentMessage}</span>
        </div>
        <p className="text-sm text-stone-600">{st.scanningHint}</p>
      </div>
    </div>
  );
}
