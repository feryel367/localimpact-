import { nextStatus } from "@/domain/report/catalog";
import { overdueSince } from "@/domain/report/escalation";
import { computeImpact } from "@/domain/report/impact";
import { Report } from "@/domain/report/report";
import type { Actor } from "@/domain/user/user";
import type { Clock, ReportReader, UserRepository } from "../ports";

export class GetReport {
  constructor(
    private readonly reader: ReportReader,
    private readonly users: UserRepository,
    private readonly clock: Clock,
  ) {}

  /** The report plus what this viewer may do with it. The rules still check every action. */
  async execute(id: string, viewer: Actor) {
    const details = await this.reader.details(id, viewer.id);
    if (!details) return null;

    const now = this.clock.now();
    const isOpen = details.status !== "RESOLVED";
    const canAssign = isOpen && viewer.role === "ADMIN";

    return {
      report: details,
      impact: computeImpact(details, now),
      overdueSince: overdueSince(details, now),
      nextStatus: nextStatus(details.status),
      managers: canAssign ? await this.users.managers() : [],
      permissions: {
        canAssign,
        canClaim: isOpen && viewer.role === "MANAGER" && details.assigneeId === null,
        canAdvance:
          isOpen && details.assigneeId !== null && Report.restore(details).canBeManagedBy(viewer),
        canSupport: isOpen && !details.supportedByViewer,
      },
    };
  }
}
