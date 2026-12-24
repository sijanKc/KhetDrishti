import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getActiveSessionUser();
  return NextResponse.json({
    loggedIn: Boolean(user),
    role: user?.role ?? null,
  });
}
