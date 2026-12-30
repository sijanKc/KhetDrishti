import { MIN_CROP_MATCH } from "@/lib/scan-rules";

export const CONFIDENCE_WEIGHT = 0.5;
export const WAIT_TIME_WEIGHT = 0.3;
export const CROP_MATCH_WEIGHT = 0.2;
export const MAX_WAIT_HOURS = 48;
export const CASE_TAKE_TIMEOUT_MINUTES = 30;

// These weights can be tuned as review-volume and expert feedback are measured.
export interface QueuePriorityInput {
  modelConfidence: number;
  cropMatch: number;
  createdAt: Date;
}

export function priorityScore(
  reviewCase: QueuePriorityInput,
  now = new Date()
): number {
  const waitHours = Math.max(
    0,
    (now.getTime() - reviewCase.createdAt.getTime()) / (60 * 60 * 1000)
  );
  return (
    CONFIDENCE_WEIGHT * (1 - reviewCase.modelConfidence) +
    WAIT_TIME_WEIGHT * Math.min(waitHours / MAX_WAIT_HOURS, 1) +
    CROP_MATCH_WEIGHT * (reviewCase.cropMatch < MIN_CROP_MATCH ? 1 : 0)
  );
}

export async function requeueExpiredTakenCases(
  now = new Date()
): Promise<number> {
  const { prisma } = await import("@/lib/prisma");
  const cutoff = new Date(
    now.getTime() - CASE_TAKE_TIMEOUT_MINUTES * 60 * 1000
  );
  const expired = await prisma.reviewCase.findMany({
    where: { status: "TAKEN", takenAt: { lt: cutoff }, answeredAt: null },
    select: { id: true },
  });
  if (expired.length === 0) {
    return 0;
  }

  const result = await prisma.reviewCase.updateMany({
    where: {
      id: { in: expired.map(({ id }) => id) },
      status: "TAKEN",
      takenAt: { lt: cutoff },
      answeredAt: null,
    },
    data: { status: "PENDING", takenById: null, takenAt: null },
  });
  return result.count;
}
