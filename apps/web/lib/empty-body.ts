import { emptyBodySchema } from "@/lib/validation";

export async function hasValidEmptyBody(request: Request): Promise<boolean> {
  if (!request.body) {
    return true;
  }
  try {
    const body = await request.text();
    if (body.trim() === "") {
      return true;
    }
    return emptyBodySchema.safeParse(JSON.parse(body)).success;
  } catch {
    return false;
  }
}
