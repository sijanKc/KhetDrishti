import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export async function hasLastLoginAtColumn(): Promise<boolean> {
  const result = await prisma.$queryRaw<Array<{ exists: boolean }>>`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = current_schema()
        AND table_name = 'User'
        AND column_name = 'lastLoginAt'
    ) AS "exists"
  `;
  return result[0]?.exists ?? false;
}

export async function updateLastLoginAtIfAvailable(userId: string): Promise<void> {
  if (!(await hasLastLoginAtColumn())) {
    return;
  }

  await prisma.$executeRaw(
    Prisma.sql`UPDATE "User" SET "lastLoginAt" = CURRENT_TIMESTAMP WHERE "id" = ${userId}`
  );
}
