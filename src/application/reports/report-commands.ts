import { DomainError } from "@/domain/errors";
import type { ReportStatus } from "@/domain/report/catalog";
import { REPORT_RULES, type Report } from "@/domain/report/report";
import type { Actor } from "@/domain/user/user";
import type { Clock, ReportRepository, UserRepository } from "../ports";

async function loadReport(reports: ReportRepository, id: string): Promise<Report> {
  const report = await reports.byId(id);
  if (!report) throw new DomainError("NOT_FOUND", "Ce signalement n’existe pas.");
  return report;
}

export class SupportReport {
  constructor(private readonly reports: ReportRepository) {}

  async execute(reportId: string, actor: Actor) {
    const report = await loadReport(this.reports, reportId);
    report.ensureOpen();

    const added = await this.reports.addSupport(reportId, actor.id);
    if (!added) throw new DomainError("ALREADY_SUPPORTED", "Vous soutenez déjà ce signalement.");
  }
}

export class AssignReport {
  constructor(
    private readonly reports: ReportRepository,
    private readonly users: UserRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: { reportId: string; assigneeId: string }, actor: Actor) {
    const report = await loadReport(this.reports, input.reportId);
    const assignee = await this.users.byId(input.assigneeId);
    if (!assignee) throw new DomainError("NOT_FOUND", "Ce responsable n’existe pas.");

    const event = report.assignTo(assignee, actor, this.clock.now());
    await this.reports.update(report, event);
  }
}

export class AdvanceReport {
  constructor(
    private readonly reports: ReportRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: { reportId: string; status: ReportStatus; note: string | null }, actor: Actor) {
    const report = await loadReport(this.reports, input.reportId);

    const event = report.advanceTo(input.status, actor, input.note, this.clock.now());
    await this.reports.update(report, event);
  }
}

export class AddComment {
  constructor(
    private readonly reports: ReportRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: { reportId: string; body: string }, actor: Actor) {
    await loadReport(this.reports, input.reportId);

    const body = input.body.trim();
    if (body.length < REPORT_RULES.comment.min || body.length > REPORT_RULES.comment.max) {
      throw new DomainError("INVALID_INPUT", "Le commentaire est vide ou trop long.");
    }

    await this.reports.addComment({
      id: crypto.randomUUID(),
      reportId: input.reportId,
      authorId: actor.id,
      body,
      createdAt: this.clock.now(),
    });
  }
}
