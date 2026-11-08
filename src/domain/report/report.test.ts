import { describe, expect, it } from "vitest";
import type { Actor } from "../user/user";
import { Report, type NewReport } from "./report";

const now = new Date("2026-01-10T10:00:00Z");
const author: Actor = { id: "author", role: "USER" };
const manager: Actor = { id: "manager", role: "MANAGER" };
const otherManager: Actor = { id: "other", role: "MANAGER" };
const admin: Actor = { id: "admin", role: "ADMIN" };

const input: NewReport = {
  title: "Lampe cassée",
  description: "La lampe du couloir ne s’allume plus.",
  category: "LIGHTING",
  place: "BLOCK_A",
  authorId: author.id,
};

const newReport = () => Report.create(input, now).report;

function assignedReport() {
  const report = newReport();
  report.assignTo(manager, admin, now);
  return report;
}

function reportInProgress() {
  const report = assignedReport();
  report.advanceTo("ACKNOWLEDGED", manager, null, now);
  report.advanceTo("IN_PROGRESS", manager, null, now);
  return report;
}

const codeOf = (action: () => unknown) => {
  try {
    action();
  } catch (error) {
    return (error as { code: string }).code;
  }
  return null;
};

describe("Report.create", () => {
  it("starts as NEW and records a creation event", () => {
    const { report, event } = Report.create(input, now);

    expect(report.snapshot.status).toBe("NEW");
    expect(event).toMatchObject({ type: "CREATED", actorId: author.id, toStatus: "NEW" });
  });

  it("rejects a title that is too short once trimmed", () => {
    expect(codeOf(() => Report.create({ ...input, title: "  ab   " }, now))).toBe("INVALID_INPUT");
  });
});

describe("assignment", () => {
  it("lets an administrator assign a manager", () => {
    const report = newReport();
    const event = report.assignTo(manager, admin, now);

    expect(report.snapshot.assigneeId).toBe(manager.id);
    expect(event).toMatchObject({ type: "ASSIGNED", actorId: admin.id, assigneeId: manager.id });
  });

  it("lets a manager claim a free report", () => {
    const report = newReport();
    report.assignTo(manager, manager, now);

    expect(report.snapshot.assigneeId).toBe(manager.id);
  });

  it("forbids a manager from taking a colleague's report", () => {
    expect(codeOf(() => assignedReport().assignTo(otherManager, otherManager, now))).toBe("FORBIDDEN");
  });

  it("refuses to assign to a regular user", () => {
    expect(codeOf(() => newReport().assignTo(author, admin, now))).toBe("INVALID_INPUT");
  });
});

describe("status workflow", () => {
  it("moves one step forward and records who did it", () => {
    const report = assignedReport();
    const event = report.advanceTo("ACKNOWLEDGED", manager, null, now);

    expect(report.snapshot.status).toBe("ACKNOWLEDGED");
    expect(event).toMatchObject({
      type: "STATUS_CHANGED",
      actorId: manager.id,
      fromStatus: "NEW",
      toStatus: "ACKNOWLEDGED",
    });
  });

  it("cannot skip a step", () => {
    expect(codeOf(() => assignedReport().advanceTo("IN_PROGRESS", manager, null, now))).toBe("INVALID_TRANSITION");
  });

  it("cannot be started without an assignee, even by an administrator", () => {
    expect(codeOf(() => newReport().advanceTo("ACKNOWLEDGED", admin, null, now))).toBe("ASSIGNEE_REQUIRED");
  });

  it.each([
    ["the author", author],
    ["another manager", otherManager],
  ])("is forbidden to %s", (_label, actor) => {
    expect(codeOf(() => assignedReport().advanceTo("ACKNOWLEDGED", actor, null, now))).toBe("FORBIDDEN");
  });

  it("is allowed to an administrator who is not the assignee", () => {
    const report = assignedReport();
    report.advanceTo("ACKNOWLEDGED", admin, null, now);

    expect(report.snapshot.status).toBe("ACKNOWLEDGED");
  });

  it.each([null, "   ", "trop court"])("requires a real resolution note (%j)", (note) => {
    expect(codeOf(() => reportInProgress().advanceTo("RESOLVED", manager, note, now))).toBe(
      note === "trop court" ? null : "RESOLUTION_NOTE_REQUIRED",
    );
  });

  it("stores the intervention and the resolution date", () => {
    const report = reportInProgress();
    report.advanceTo("RESOLVED", manager, "Ampoule remplacée par le service technique.", now);

    expect(report.snapshot).toMatchObject({
      status: "RESOLVED",
      resolutionNote: "Ampoule remplacée par le service technique.",
      resolvedAt: now,
    });
  });
});
