"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Image from "next/image";
import { Camera, ImagePlus, Trash2, Upload } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface PhotoPickerProps {
  previewUrl: string | null;
  errorMessage: string | null;
  disabled?: boolean;
  onFilePicked: (file: File) => void;
  onRemove: () => void;
}

// Step 2: Mobile-first camera/gallery upload, desktop drag-and-drop, photo tips, and preview.
export function PhotoPicker({
  previewUrl,
  errorMessage,
  disabled = false,
  onFilePicked,
  onRemove,
}: PhotoPickerProps) {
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
      <p className="text-base font-bold text-stone-900 sm:text-lg">
        {st.step2Label}
      </p>

      {/* Hidden inputs: one with capture="environment" for camera, one without for gallery */}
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

      {previewUrl ? (
        <div className="rounded-xl border border-forest/25 bg-mint-soft/40 p-4">
          <div className="overflow-hidden rounded-lg border border-stone-200 bg-white">
            <Image
              src={previewUrl}
              alt={st.previewAlt}
              width={640}
              height={480}
              unoptimized
              className="max-h-72 w-full object-contain bg-stone-100"
            />
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 transition-colors hover:border-crimson/50 hover:text-crimson focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              <span>{st.removeChangeBtn}</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed transition-colors ${
            isDragging
              ? "border-forest bg-mint/50"
              : "border-forest/35 bg-mint-soft/40"
          }`}
        >
          {/* Clicking the drop zone area acts as a button to open the file picker */}
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={disabled}
            className="flex w-full flex-col items-center rounded-t-xl px-5 pt-6 pb-4 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60 sm:px-6"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-mint text-forest">
              <Upload className="h-6 w-6" />
            </span>
            <span className="mt-3 text-base font-semibold text-stone-900">
              {st.dropZoneTitle}
            </span>
            <span className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
              {st.dropZoneHint}
            </span>
          </button>

          {/* Two clear mobile-friendly action buttons */}
          <div className="grid grid-cols-1 gap-3 px-5 pb-5 sm:grid-cols-2 sm:px-6 sm:pb-6">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              disabled={disabled}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-4 text-base font-semibold text-white transition-colors hover:bg-forest-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Camera className="h-5 w-5 shrink-0" />
              <span>{st.takePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={disabled}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-forest bg-white px-4 text-base font-semibold text-forest transition-colors hover:bg-mint/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ImagePlus className="h-5 w-5 shrink-0" />
              <span>{st.chooseGalleryBtn}</span>
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <p
          role="alert"
          className="rounded-lg border-l-4 border-l-crimson bg-red-50 px-4 py-3 text-sm font-medium text-crimson"
        >
          {errorMessage}
        </p>
      )}

      {/* Photo tips box */}
      <div className="rounded-xl border border-forest/15 bg-mint-soft/70 p-4">
        <p className="text-sm font-bold text-forest">{st.tipsTitle}</p>
        <ul className="mt-2 grid gap-1.5 text-sm text-stone-700 sm:grid-cols-2">
          {st.tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-forest"
              />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
