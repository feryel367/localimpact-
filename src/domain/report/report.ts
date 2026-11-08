import { DomainError } from "../errors";
import type { Actor } from "../user/user";
import { nextStatus, type Category, type Place, type ReportStatus } from "./catalog";

export const REPORT_RULES = {
  title: { min: 5, max: 120 },
  description: { min: 10, max: 2000 },
  resolutionNote: { min: 10, max: 1000 },
  comment: { min: 2, max: 1000 },
} as const;

export type ReportEventType = "CREATED" | "ASSIGNED" | "STATUS_CHANGED";

/** One line of a report's history: what changed, when, and who did it. */
export type ReportEvent = {
  id: string;
  reportId: string;
  type: ReportEventType;
  actorId: string;
  assigneeId: string | null;
  fromStatus: ReportStatus | null;
  toStatus: ReportStatus | null;
  note: string | null;
  createdAt: Date;
};

export type ReportState = {
  id: string;
  title: string;
  description: string;
  category: Category;
  place: Place;
  status: ReportStatus;
  authorId: string;
  assigneeId: string | null;
  resolutionNote: string | null;
  createdAt: Date;
  resolvedAt: Date | null;
  version: number;
};

export type NewReport = Pick<
  ReportState,
  "title" | "description" | "category" | "place" | "authorId"
>;

export class Report {
  private constructor(private state: ReportState) {}

  static create(input: NewReport, now: Date) {
    const title = requireLength(input.title, REPORT_RULES.title, "Le titre");
    const description = requireLength(
      input.description,
      REPORT_RULES.description,
      "La description",
    );

    const report = new Report({
      id: crypto.randomUUID(),
      category: input.category,
      place: input.place,
      authorId: input.authorId,
      title,
      description,
      status: "NEW",
      assigneeId: null,
      resolutionNote: null,
      createdAt: now,
      resolvedAt: null,
      version: 0,
    });

    return { report, event: report.event("CREATED", input.authorId, now, { toStatus: "NEW" }) };
  }

  static restore(state: ReportState) {
    return new Report(state);
  }

  get snapshot(): Readonly<ReportState> {
    return this.state;
  }

  /** An administrator can always manage; a manager only what is assigned to them. */
  canBeManagedBy(actor: Actor) {
    return (
      actor.role === "ADMIN" ||
      (actor.role === "MANAGER" && this.state.assigneeId === actor.id)
    );
  }

  /** An administrator assigns to any manager; a manager can only claim a free report. */
  assignTo(assignee: Actor, by: Actor, now: Date) {
    this.ensureOpen();

    if (assignee.role !== "MANAGER" && assignee.role !== "ADMIN") {
      throw new DomainError("INVALID_INPUT", "Seul un responsable peut recevoir un signalement.");
    }
    const claimsFreeReport =
      by.role === "MANAGER" && assignee.id === by.id && this.state.assigneeId === null;
    if (by.role !== "ADMIN" && !claimsFreeReport) {
      throw new DomainError("FORBIDDEN", "Vous ne pouvez pas attribuer ce signalement.");
    }

    this.state = { ...this.state, assigneeId: assignee.id };
    return this.event("ASSIGNED", by.id, now, { assigneeId: assignee.id });
  }

  /** Moves the report exactly one step forward: statuses cannot be skipped or reverted. */
  advanceTo(status: ReportStatus, by: Actor, note: string | null, now: Date) {
    if (!this.canBeManagedBy(by)) {
      throw new DomainError("FORBIDDEN", "Seul le responsable attribué ou un administrateur peut changer le statut.");
    }
    if (nextStatus(this.state.status) !== status) {
      throw new DomainError("INVALID_TRANSITION", "Ce changement de statut n’est pas autorisé.");
    }
    if (this.state.assigneeId === null) {
      throw new DomainError("ASSIGNEE_REQUIRED", "Attribuez d’abord ce signalement à un responsable.");
    }

    const trimmedNote = note?.trim() || null;
    const isResolution = status === "RESOLVED";
    if (isResolution && (trimmedNote?.length ?? 0) < REPORT_RULES.resolutionNote.min) {
      throw new DomainError("RESOLUTION_NOTE_REQUIRED", "Décrivez l’intervention réalisée pour résoudre ce signalement.");
    }

    const fromStatus = this.state.status;
    this.state = {
      ...this.state,
      status,
      resolutionNote: isResolution ? trimmedNote : this.state.resolutionNote,
      resolvedAt: isResolution ? now : null,
    };
    return this.event("STATUS_CHANGED", by.id, now, {
      fromStatus,
      toStatus: status,
      note: trimmedNote,
    });
  }

  /** A resolved problem no longer needs support: the author should open a new report. */
  ensureOpen() {
    if (this.state.status === "RESOLVED") {
      throw new DomainError("REPORT_CLOSED", "Ce signalement est déjà résolu.");
    }
  }

  private event(
    type: ReportEventType,
    actorId: string,
    createdAt: Date,
    details: Partial<Pick<ReportEvent, "assigneeId" | "fromStatus" | "toStatus" | "note">>,
  ): ReportEvent {
    return {
      id: crypto.randomUUID(),
      reportId: this.state.id,
      type,
      actorId,
      assigneeId: null,
      fromStatus: null,
      toStatus: null,
      note: null,
      createdAt,
      ...details,
    };
  }
}

function requireLength(value: string, rule: { min: number; max: number }, label: string) {
  const trimmed = value.trim();
  if (trimmed.length < rule.min || trimmed.length > rule.max) {
    throw new DomainError("INVALID_INPUT", `${label} doit contenir entre ${rule.min} et ${rule.max} caractères.`);
  }
  return trimmed;
}
