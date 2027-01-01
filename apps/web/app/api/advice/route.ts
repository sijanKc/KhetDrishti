import { NextResponse } from "next/server";
import { getActiveSessionUser } from "@/lib/auth";
import { getDiseaseInfo } from "@/lib/disease-info";
import { isHealthyPrediction, isScanCrop } from "@/lib/scan-rules";
import { DISEASE_NAMES } from "@/lib/disease-names";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

function codeMatchesCrop(code: string, crop: string): boolean {
  const modelCrop = code.split("___")[0];
  if (modelCrop === "Corn_(maize)") {
    return crop === "maize";
  }
  return modelCrop === crop;
}

export async function GET(request: Request) {
  try {
    const user = await getActiveSessionUser();
    if (!user) {
      return json({ error: "unauthorized" }, 401);
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim() ?? "";
    const crop = searchParams.get("crop")?.trim() ?? "";
    if (
      !code ||
      code.length > 120 ||
      !isScanCrop(crop) ||
      !Object.hasOwn(DISEASE_NAMES, code)
    ) {
      return json({ error: "invalidRequest" }, 400);
    }

    if (!codeMatchesCrop(code, crop) || isHealthyPrediction(code)) {
      return json({ entry: null });
    }

    const entry = await getDiseaseInfo(code);
    if (
      !entry ||
      entry.level === "NONE" ||
      entry.references.length === 0
    ) {
      return json({ entry: null });
    }
    return json({ entry });
  } catch {
    return json({ error: "serverError" }, 500);
  }
}
