import { Prisma } from "@/lib/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export interface AuditEntry {
  action: string;
  actorId: string;
  targetId: string;
  meta?: {
    caseId?: string;
    farmerId?: string;
    requestId?: string;
    phoneLast4?: string;
    role?: string;
    fields?: string[];
  };
}

type AuditClient = Pick<Prisma.TransactionClient, "auditLog">;

export async function writeAudit(
  entry: AuditEntry,
  client: AuditClient = prisma
): Promise<void> {
  await client.auditLog.create({
    data: {
      action: entry.action,
      actorId: entry.actorId,
      targetId: entry.targetId,
      meta: entry.meta ?? Prisma.JsonNull,
    },
  });
}
