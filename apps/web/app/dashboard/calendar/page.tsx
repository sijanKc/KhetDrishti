import { Suspense } from "react";
import type { Metadata } from "next";
import { FarmingCalendarView } from "@/components/calendar/FarmingCalendarView";
import { requireRoleUser } from "@/lib/auth";
import { estimateBsMonth } from "@/lib/farming-calendar";
import { PROVINCES } from "@/lib/nepal-locations";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Farming Calendar — KhetDrishti (खेतदृष्टि)",
};

function CalendarFallback() {
  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-10 sm:px-6">
      <div className="h-20 animate-pulse rounded-2xl bg-white/80" />
      <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
      <div className="h-48 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function CalendarContent() {
  const user = await requireRoleUser("FARMER");

  let initialProvince = "";
  let initialDistrict = "";
  let profileLoadError = false;

  try {
    const profile = await prisma.farmerProfile.findUnique({
      where: { userId: user.id },
      select: {
        province: true,
        district: true,
      },
    });

    if (profile && profile.province in PROVINCES) {
      initialProvince = profile.province;
      if (PROVINCES[profile.province].includes(profile.district)) {
        initialDistrict = profile.district;
      }
    }
  } catch {
    profileLoadError = true;
  }

  const initialMonth = estimateBsMonth(new Date());

  return (
    <FarmingCalendarView
      initialProvince={initialProvince}
      initialDistrict={initialDistrict}
      initialMonth={initialMonth}
      profileLoadError={profileLoadError}
    />
  );
}

export default function FarmingCalendarPage() {
  return (
    <Suspense fallback={<CalendarFallback />}>
      <CalendarContent />
    </Suspense>
  );
}
