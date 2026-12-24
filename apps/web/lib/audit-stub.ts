export interface AuditEntry {
  action: string;
  actorId: string;
  targetId: string;
  meta?: { caseId: string };
}

// The stub intentionally does not persist the supplied metadata.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function writeAudit(_entry: AuditEntry): Promise<void> {
  // TODO: persist this safe metadata when an audit log is available.
}
