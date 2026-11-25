import type { ReportStatus } from "./catalog";

const MS_PER_HOUR = 3_600_000;

export type OpenStatus = Exclude<ReportStatus, "RESOLVED">;

/** How long a report may stay in each open status before it needs attention. */
export const ESCALATION_HOURS: Record<OpenStatus, number> = {
  NEW: 48,
  ACKNOWLEDGED: 72,
  IN_PROGRESS: 168,
};

export type EscalationInput = {
  status: ReportStatus;
  /** When the report entered its current status. */
  statusSince: Date;
};

/** The moment the report became overdue, or null while it is on time or resolved. */
export function overdueSince({ status, statusSince }: EscalationInput, now: Date): Date | null {
  if (status === "RESOLVED") return null;

  const deadline = new Date(statusSince.getTime() + ESCALATION_HOURS[status] * MS_PER_HOUR);
  return deadline <= now ? deadline : null;
}
