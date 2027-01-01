"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import { Camera, ImagePlus, RefreshCw } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface PhotoFrameProps {
  previewUrl: string | null;
  errorMessage: string | null;
  disabled?: boolean;
  onFilePicked: (file: File) => void;
  onRemove: () => void;
}

// Reusable corner-bracket camera frame outline drawn with CSS borders.
export function CameraCornerBrackets() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 h-7 w-7 rounded-tl-md border-l-4 border-t-4 border-forest"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-3 h-7 w-7 rounded-tr-md border-r-4 border-t-4 border-forest"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 h-7 w-7 rounded-bl-md border-b-4 border-l-4 border-forest"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 right-3 h-7 w-7 rounded-br-md border-b-4 border-r-4 border-forest"
      />
    </>
  );
}

// Step 2: Camera-frame photo picker with corner brackets, camera/gallery buttons, and drag-and-drop.
export function PhotoFrame({
  previewUrl,
  errorMessage,
  disabled = false,
  onFilePicked,
  onRemove,
}: PhotoFrameProps) {
  const { t } = useLanguage();
  const st = t.scan;

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    // Reset so picking the same file again triggers onChange.
    event.target.value = "";
    if (picked) {
      onFilePicked(picked);
    }
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) {
      return;
    }
    const dropped = event.dataTransfer.files?.[0];
    if (dropped) {
      onFilePicked(dropped);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-lg font-bold text-stone-900">{st.step2Label}</p>

      {/* Hidden inputs: rear camera and gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        disabled={disabled}
        aria-label={st.takePhotoBtn}
        className="sr-only"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        disabled={disabled}
        aria-label={st.chooseGalleryBtn}
        className="sr-only"
      />

      {/* Camera frame box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-[20px] border-2 transition-colors ${
          previewUrl
            ? "border-forest/30 bg-stone-100"
            : isDragging
              ? "border-forest bg-mint/60"
              : "border-dashed border-forest/30 bg-mint-soft/75"
        }`}
      >
        <CameraCornerBrackets />

        {previewUrl ? (
          <>
            <Image
              src={previewUrl}
              alt={st.previewAlt}
              width={640}
              height={480}
              unoptimized
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="absolute bottom-4 right-4 inline-flex min-h-12 items-center gap-2 rounded-full border border-forest/25 bg-white/95 px-4 text-sm font-bold text-forest shadow-sm backdrop-blur-xs transition-colors hover:bg-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{st.changePhotoBtn}</span>
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={disabled}
            className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 py-6 text-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
          >
            {/* Simple inline SVG leaf outline */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="h-16 w-16 text-forest"
            >
              <path
                d="M14 50 C14 28 28 14 50 14 C50 36 36 50 14 50 Z"
                fill="#DCFCE7"
                fillOpacity="0.65"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M14 50 L41 23 M26 38 L25 28 M26 38 L36 39 M34 30 L33 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>

            <span className="max-w-xs text-lg font-bold leading-snug text-stone-900">
              {st.framePrompt}
            </span>
            <span className="text-sm text-stone-600">{st.dropZoneHint}</span>
          </button>
        )}
      </div>

      {/* Two large mobile-friendly buttons */}
      {!previewUrl && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={disabled}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Camera aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>{st.takePhotoBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={disabled}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-forest bg-white px-5 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ImagePlus aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>{st.chooseGalleryBtn}</span>
          </button>
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-base font-medium text-crimson"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
