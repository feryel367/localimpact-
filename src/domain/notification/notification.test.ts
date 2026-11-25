import { describe, expect, it } from "vitest";
import type { Actor } from "../user/user";
import { notificationsFor, type Activity, type OverdueReport } from "./notification";

const author: Actor = { id: "author", role: "USER" };
const supporter: Actor = { id: "supporter", role: "USER" };
const stranger: Actor = { id: "stranger", role: "USER" };
const manager: Actor = { id: "manager", role: "MANAGER" };
const otherManager: Actor = { id: "other-manager", role: "MANAGER" };
const admin: Actor = { id: "admin", role: "ADMIN" };

const report = { id: "r1", number: 7, title: "Rampe fissurée", authorId: author.id, assigneeId: manager.id };
let sequence = 0;

const activity = (overrides: Partial<Activity>): Activity => ({
  id: `a${++sequence}`,
  type: "STATUS_CHANGED",
  actorId: manager.id,
  actorName: "Amira",
  assigneeId: null,
  toStatus: "IN_PROGRESS",
  note: null,
  createdAt: new Date(`2026-01-20T10:0${sequence % 10}:00Z`),
  report,
  viewerSupports: false,
  ...overrides,
});

const kinds = (viewer: Actor, items: Activity[], overdue: OverdueReport[] = []) =>
  notificationsFor(viewer, items, overdue).map(({ kind }) => kind);

describe("notificationsFor", () => {
  it("tells the author every time the status changes", () => {
    expect(kinds(author, [activity({})])).toEqual(["STATUS_CHANGED"]);
  });

  it("never notifies someone of their own action", () => {
    expect(kinds(manager, [activity({ actorId: manager.id })])).toEqual([]);
  });

  it("tells supporters only when the problem is resolved", () => {
    const progress = activity({ viewerSupports: true });
    const resolution = activity({ viewerSupports: true, toStatus: "RESOLVED" });

    expect(kinds(supporter, [progress, resolution])).toEqual(["SUPPORTED_RESOLVED"]);
    expect(kinds(stranger, [activity({ toStatus: "RESOLVED" })])).toEqual([]);
  });

  it("tells a manager what was assigned to them and the author who took it", () => {
    const assignment = activity({ type: "ASSIGNED", actorId: admin.id, assigneeId: manager.id });

    expect(kinds(manager, [assignment])).toEqual(["ASSIGNED"]);
    expect(kinds(author, [assignment])).toEqual(["TAKEN_IN_CHARGE"]);
  });

  it("tells the author and the assigned manager about comments", () => {
    const comment = activity({ type: "COMMENTED", actorId: stranger.id, toStatus: null });

    expect(kinds(author, [comment])).toEqual(["COMMENTED"]);
    expect(kinds(manager, [comment])).toEqual(["COMMENTED"]);
    expect(kinds(supporter, [{ ...comment, viewerSupports: true }])).toEqual([]);
  });

  it("tells administrators only about new reports", () => {
    const creation = activity({ type: "CREATED", actorId: author.id, toStatus: "NEW" });

    expect(kinds(admin, [creation])).toEqual(["NEW_REPORT"]);
    expect(kinds(manager, [creation])).toEqual([]);
  });

  it("raises a late report to administrators and to the manager handling it", () => {
    const late: OverdueReport[] = [{ report, status: "NEW", overdueSince: new Date("2026-01-19T00:00:00Z") }];

    expect(kinds(admin, [], late)).toEqual(["OVERDUE"]);
    expect(kinds(manager, [], late)).toEqual(["OVERDUE"]);
    expect(kinds(otherManager, [], late)).toEqual([]);
    expect(kinds(author, [], late)).toEqual([]);
  });

  it("lists the newest first", () => {
    const older = activity({ createdAt: new Date("2026-01-01T00:00:00Z") });
    const newer = activity({ createdAt: new Date("2026-01-02T00:00:00Z") });

    expect(notificationsFor(author, [older, newer], []).map(({ id }) => id)).toEqual([newer.id, older.id]);
  });
});
