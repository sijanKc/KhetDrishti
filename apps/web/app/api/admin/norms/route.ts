import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { getFertilizerNorms } from "@/lib/fertilizer-norms";

export async function GET() {
  const admin = await getActiveSessionUser();
  if (!admin) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }
  if (admin.role !== "ADMIN") {
    return NextResponse.json({ error: "Not authorized." }, { status: 403 });
  }

  try {
    return NextResponse.json({ norms: await getFertilizerNorms() });
  } catch (error) {
    console.error("[admin:norms] Load failed.", {
      type: error instanceof Error ? error.name : typeof error,
    });
    return NextResponse.json(
      { error: "Unable to load fertilizer norms right now." },
      { status: 500 }
    );
  }
}
