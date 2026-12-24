import "server-only";

import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { prisma } from "@/lib/prisma";
import {
  isValidCasePhoto,
  MAX_CASE_PHOTO_BYTES,
} from "@/lib/case-photo-validation";

const BUCKET = "case-photos";
const SIGNED_URL_TTL_SECONDS = 300;

let client: SupabaseClient | null = null;

function getStorageClient(): SupabaseClient {
  if (client) {
    return client;
  }
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error("Case photo storage is not configured.");
  }
  client = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return client;
}

async function assertPrivateBucket(): Promise<void> {
  const { data, error } = await getStorageClient().storage.getBucket(BUCKET);
  if (error || !data || data.public) {
    throw new Error("Private case photo storage is unavailable.");
  }
}

function isSafeCasePhotoPath(path: string): boolean {
  return /^cases\/[0-9a-f-]{36}\.jpg$/i.test(path);
}

export async function uploadCasePhoto(
  bytes: Uint8Array,
  mime: string
): Promise<string> {
  if (
    !isValidCasePhoto(bytes, mime) ||
    bytes.byteLength > MAX_CASE_PHOTO_BYTES
  ) {
    throw new Error("Invalid case photo.");
  }
  await assertPrivateBucket();
  const path = `cases/${randomUUID()}.jpg`;
  const { data, error } = await getStorageClient()
    .storage.from(BUCKET)
    .upload(path, bytes, {
      contentType: mime,
      upsert: false,
    });
  if (error || !data) {
    throw new Error("Could not store the case photo.");
  }
  return data.path;
}

export async function createSignedUrl(
  path: string,
  expiresInSeconds = SIGNED_URL_TTL_SECONDS
): Promise<string> {
  if (!isSafeCasePhotoPath(path) || expiresInSeconds !== SIGNED_URL_TTL_SECONDS) {
    throw new Error("Invalid case photo request.");
  }
  await assertPrivateBucket();
  const { data, error } = await getStorageClient()
    .storage.from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) {
    throw new Error("Could not load the case photo.");
  }
  return data.signedUrl;
}

export async function deletePhoto(path: string): Promise<void> {
  if (!isSafeCasePhotoPath(path)) {
    throw new Error("Invalid case photo path.");
  }
  const { error } = await getStorageClient()
    .storage.from(BUCKET)
    .remove([path]);
  if (error) {
    throw new Error("Could not remove the case photo.");
  }
}

// Call before deleting a farmer; the database cascade cannot remove storage objects.
export async function deleteFarmerCasePhotosBestEffort(
  farmerId: string
): Promise<{ deleted: number; failed: number }> {
  const cases = await prisma.reviewCase.findMany({
    where: { farmerId },
    select: { photoPath: true },
  });
  const outcomes = await Promise.allSettled(
    cases.map(({ photoPath }) => deletePhoto(photoPath))
  );
  return {
    deleted: outcomes.filter((outcome) => outcome.status === "fulfilled").length,
    failed: outcomes.filter((outcome) => outcome.status === "rejected").length,
  };
}
