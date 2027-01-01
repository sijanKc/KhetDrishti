import { prisma } from "@/lib/prisma";

export interface DailyScanBucket {
  date: string; // YYYY-MM-DD in Asia/Kathmandu
  count: number;
}

export interface CropCount {
  crop: string;
  count: number;
}

export interface DiseaseCount {
  code: string;
  count: number;
}

export interface AdminOverviewData {
  todayKathmandu: string;
  counts: {
    farmers: number | null;
    activeFarmers: number | null;
    experts: number | null;
    scans: number | null;
    scansLast7Days: number | null;
    plots: number | null;
    newFarmersLast7Days: number | null;
    uncertainScans: number | null;
    deactivatedFarmers: number | null;
    mustChangePassword: number | null;
    pendingResetRequests: number | null;
  };
  dailyScans: DailyScanBucket[] | null;
  scansByCrop: CropCount[] | null;
  topDiseases: DiseaseCount[] | null;
  mlStatus: "online" | "offline";
}

const ktmDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kathmandu",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function formatKathmanduDate(date: Date): string {
  return ktmDateFormatter.format(date);
}

async function safeQuery<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

async function checkMlHealth(): Promise<"online" | "offline"> {
  const baseUrl = process.env.NEXT_PUBLIC_ML_URL;
  if (!baseUrl) {
    return "offline";
  }
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, "")}/health`, {
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });
    return res.ok ? "online" : "offline";
  } catch {
    return "offline";
  }
}

export async function getAdminOverviewData(): Promise<AdminOverviewData> {
  const now = new Date();
  const todayKathmandu = formatKathmanduDate(now);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const fifteenDaysAgo = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000);

  const [
    farmers,
    activeFarmers,
    experts,
    scans,
    scansLast7Days,
    plots,
    newFarmersLast7Days,
    uncertainScans,
    deactivatedFarmers,
    mustChangePassword,
    pendingResetRequests,
    recentScanDates,
    cropGroups,
    diseaseGroups,
    mlStatus,
  ] = await Promise.all([
    safeQuery(() => prisma.user.count({ where: { role: "FARMER" } })),
    safeQuery(() =>
      prisma.user.count({ where: { role: "FARMER", isActive: true } })
    ),
    safeQuery(() => prisma.user.count({ where: { role: "EXPERT" } })),
    safeQuery(() => prisma.scan.count()),
    safeQuery(() =>
      prisma.scan.count({ where: { createdAt: { gte: sevenDaysAgo } } })
    ),
    safeQuery(() => prisma.plot.count()),
    safeQuery(() =>
      prisma.user.count({
        where: { role: "FARMER", createdAt: { gte: sevenDaysAgo } },
      })
    ),
    safeQuery(() => prisma.scan.count({ where: { uncertain: true } })),
    safeQuery(() =>
      prisma.user.count({ where: { role: "FARMER", isActive: false } })
    ),
    safeQuery(() =>
      prisma.user.count({ where: { mustChangePassword: true } })
    ),
    safeQuery(() =>
      prisma.passwordResetRequest.count({ where: { status: "PENDING" } })
    ),
    safeQuery(() =>
      prisma.scan.findMany({
        where: { createdAt: { gte: fifteenDaysAgo } },
        select: { createdAt: true },
      })
    ),
    safeQuery(() =>
      prisma.scan.groupBy({
        by: ["crop"],
        _count: { _all: true },
      })
    ),
    safeQuery(() =>
      prisma.scan.groupBy({
        by: ["topCode"],
        _count: { _all: true },
        orderBy: { _count: { topCode: "desc" } },
        take: 5,
      })
    ),
    checkMlHealth(),
  ]);

  let dailyScans: DailyScanBucket[] | null = null;
  if (recentScanDates !== null) {
    const bucketMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const day = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      bucketMap.set(formatKathmanduDate(day), 0);
    }
    for (const row of recentScanDates) {
      const key = formatKathmanduDate(row.createdAt);
      if (bucketMap.has(key)) {
        bucketMap.set(key, (bucketMap.get(key) ?? 0) + 1);
      }
    }
    dailyScans = Array.from(bucketMap.entries()).map(([date, count]) => ({
      date,
      count,
    }));
  }

  const scansByCrop: CropCount[] | null = cropGroups
    ? cropGroups.map((g) => ({ crop: g.crop, count: g._count._all }))
    : null;

  const topDiseases: DiseaseCount[] | null = diseaseGroups
    ? diseaseGroups.map((g) => ({ code: g.topCode, count: g._count._all }))
    : null;

  return {
    todayKathmandu,
    counts: {
      farmers,
      activeFarmers,
      experts,
      scans,
      scansLast7Days,
      plots,
      newFarmersLast7Days,
      uncertainScans,
      deactivatedFarmers,
      mustChangePassword,
      pendingResetRequests,
    },
    dailyScans,
    scansByCrop,
    topDiseases,
    mlStatus,
  };
}
