import { ALLOWED_IMAGE_TYPES } from "@/lib/scan-rules";

export const MAX_CASE_PHOTO_BYTES = 5 * 1024 * 1024;
export type CasePhotoMime = (typeof ALLOWED_IMAGE_TYPES)[number];

const IMAGE_SIGNATURES: Record<
  CasePhotoMime,
  (bytes: Uint8Array) => boolean
> = {
  "image/jpeg": (bytes) =>
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff,
  "image/png": (bytes) =>
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a,
  "image/webp": (bytes) =>
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50,
};

export function isValidCasePhoto(
  bytes: Uint8Array,
  mime: string
): mime is CasePhotoMime {
  if (bytes.length === 0 || bytes.length > MAX_CASE_PHOTO_BYTES) {
    return false;
  }
  let imageMime: CasePhotoMime | undefined;
  for (const allowedMime of ALLOWED_IMAGE_TYPES) {
    if (mime === allowedMime) {
      imageMime = allowedMime;
      break;
    }
  }
  if (!imageMime) {
    return false;
  }
  return IMAGE_SIGNATURES[imageMime](bytes);
}
