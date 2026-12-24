import { emptyBodySchema } from "@/lib/validation";

export async function hasValidEmptyBody(request: Request): Promise<boolean> {
  if (!request.body) {
    return true;
  }
  try {
    return emptyBodySchema.safeParse(await request.json()).success;
  } catch {
    return false;
  }
}
