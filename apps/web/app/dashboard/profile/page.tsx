import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileManager } from "@/components/dashboard/ProfileManager";
import { requireRoleUser } from "@/lib/auth";
import { maskPhone } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "My Profile — KhetDrishti (खेतदृष्टि)",
};

function ProfileFallback() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="h-64 animate-pulse rounded-2xl bg-white/80" />
    </div>
  );
}

async function ProfileContent() {
  const sessionUser = await requireRoleUser("FARMER");

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      name: true,
      phone: true,
      createdAt: true,
      profile: {
        select: {
          province: true,
          district: true,
          palika: true,
        },
      },
    },
  });

  if (!user || !user.profile) {
    redirect("/login");
  }

  return (
    <ProfileManager
      initialProfile={{
        name: user.name,
        maskedPhone: maskPhone(user.phone),
        province: user.profile.province,
        district: user.profile.district,
        palika: user.profile.palika ?? "",
        memberSince: user.createdAt.toISOString(),
      }}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileFallback />}>
      <ProfileContent />
    </Suspense>
  );
}
