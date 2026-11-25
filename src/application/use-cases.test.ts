import { beforeEach, describe, expect, it } from "vitest";
import type { Actor } from "@/domain/user/user";
import { LogIn } from "./auth/log-in";
import { RegisterUser } from "./auth/register-user";
import { GetNotifications, MarkNotificationsSeen } from "./notifications/notifications";
import type { NotificationStore } from "./ports";
import { GetSessionUser, LogOut } from "./auth/session-queries";
import { CreateReport } from "./reports/create-report";
import { GetStatistics } from "./reports/report-insights";
import { AddComment, AdvanceReport, AssignReport, SupportReport } from "./reports/report-commands";
import { FakeReports, FakeSessions, FakeUsers, fakeHasher, fixedClock } from "./testing/fakes";
import { ChangeUserRole } from "./users/manage-users";

const clock = fixedClock(new Date("2026-02-01T08:00:00Z"));
const user: Actor = { id: "user", role: "USER" };
const manager: Actor = { id: "manager", role: "MANAGER" };
const admin: Actor = { id: "admin", role: "ADMIN" };

const rejectionCode = (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error: { code: string }) => error.code,
  );

let users: FakeUsers;
let reports: FakeReports;

beforeEach(() => {
  users = new FakeUsers();
  reports = new FakeReports();
  for (const actor of [user, manager, admin]) {
    users.accounts.push({ ...actor, name: actor.id, email: `${actor.id}@test.tn`, passwordHash: "x" });
  }
});

const createReport = () =>
  new CreateReport(reports, clock).execute({
    title: "Rampe d’accès abîmée",
    description: "La rampe devant le bloc A est fissurée.",
    category: "ACCESSIBILITY",
    place: "BLOCK_A",
    authorId: user.id,
    photoBytes: null,
  });

describe("authentication", () => {
  const sessions = () => new FakeSessions(users);
  const register = new RegisterUser(new FakeUsers(), fakeHasher);

  it("always registers a regular user, with a normalized email", async () => {
    const target = new RegisterUser(users, fakeHasher);
    await target.execute({ name: " Sara ", email: " SARA@Test.tn ", password: "motdepasse" });

    expect(await users.accountByEmail("sara@test.tn")).toMatchObject({ name: "Sara", role: "USER" });
  });

  it("refuses a second account with the same email", async () => {
    const input = { name: "Sara", email: "dup@test.tn", password: "motdepasse" };
    await register.execute(input);

    expect(await rejectionCode(register.execute(input))).toBe("EMAIL_TAKEN");
  });

  it("opens a session that resolves to the user, until logout", async () => {
    const store = sessions();
    await new RegisterUser(users, fakeHasher).execute({ name: "Sara", email: "sara@test.tn", password: "motdepasse" });

    const { token } = await new LogIn(users, fakeHasher, store, clock).execute("sara@test.tn", "motdepasse");
    const getUser = new GetSessionUser(store, clock);

    expect(await getUser.execute(token)).toMatchObject({ email: "sara@test.tn" });
    await new LogOut(store).execute(token);
    expect(await getUser.execute(token)).toBeNull();
  });

  it.each([
    ["sara@test.tn", "mauvais"],
    ["inconnu@test.tn", "motdepasse"],
  ])("gives the same error for bad credentials (%s)", async (email, password) => {
    await new RegisterUser(users, fakeHasher).execute({ name: "Sara", email: "sara@test.tn", password: "motdepasse" });
    const login = new LogIn(users, fakeHasher, sessions(), clock);

    expect(await rejectionCode(login.execute(email, password))).toBe("INVALID_CREDENTIALS");
  });
});

describe("reports", () => {
  it("creates a report with its first history line", async () => {
    const { id } = await createReport();

    expect(reports.states.get(id)?.status).toBe("NEW");
    expect(reports.events).toHaveLength(1);
  });

  it("lets a user support a report only once", async () => {
    const { id } = await createReport();
    const support = new SupportReport(reports);

    await support.execute(id, manager);
    expect(await rejectionCode(support.execute(id, manager))).toBe("ALREADY_SUPPORTED");
  });

  it("records every step of the workflow in the history", async () => {
    const { id } = await createReport();
    const advance = new AdvanceReport(reports, clock);

    await new AssignReport(reports, users, clock).execute({ reportId: id, assigneeId: manager.id }, admin);
    await advance.execute({ reportId: id, status: "ACKNOWLEDGED", note: null }, manager);
    await advance.execute({ reportId: id, status: "IN_PROGRESS", note: null }, manager);
    await advance.execute({ reportId: id, status: "RESOLVED", note: "Rampe réparée par l’équipe." }, manager);

    expect(reports.events.map(({ type }) => type)).toEqual([
      "CREATED",
      "ASSIGNED",
      "STATUS_CHANGED",
      "STATUS_CHANGED",
      "STATUS_CHANGED",
    ]);
    expect(await rejectionCode(new SupportReport(reports).execute(id, user))).toBe("REPORT_CLOSED");
  });

  it("refuses a status change from a regular user", async () => {
    const { id } = await createReport();
    await new AssignReport(reports, users, clock).execute({ reportId: id, assigneeId: manager.id }, admin);

    const attempt = new AdvanceReport(reports, clock).execute({ reportId: id, status: "ACKNOWLEDGED", note: null }, user);
    expect(await rejectionCode(attempt)).toBe("FORBIDDEN");
  });

  it("rejects an empty comment", async () => {
    const { id } = await createReport();

    expect(await rejectionCode(new AddComment(reports, clock).execute({ reportId: id, body: "  " }, user))).toBe("INVALID_INPUT");
  });

  it("reports a missing report", async () => {
    expect(await rejectionCode(new SupportReport(reports).execute("ghost", user))).toBe("NOT_FOUND");
  });
});

describe("role protection", () => {
  it("keeps statistics away from regular users", async () => {
    const reader = { statisticsRows: async () => [] } as never;

    expect(await rejectionCode(new GetStatistics(reader, clock).execute(user))).toBe("FORBIDDEN");
    expect(await new GetStatistics(reader, clock).execute(manager)).toMatchObject({ total: 0 });
  });

  it("only lets an administrator change someone else's role", async () => {
    const change = new ChangeUserRole(users);

    expect(await rejectionCode(change.execute({ userId: user.id, role: "ADMIN" }, manager))).toBe("FORBIDDEN");
    expect(await rejectionCode(change.execute({ userId: admin.id, role: "USER" }, admin))).toBe("FORBIDDEN");

    await change.execute({ userId: user.id, role: "MANAGER" }, admin);
    expect((await users.byId(user.id))?.role).toBe("MANAGER");
  });
});

describe("notifications", () => {
  const report = { id: "r1", number: 3, title: "Rampe", authorId: user.id, assigneeId: manager.id };
  const at = (iso: string) => new Date(`2026-01-${iso}Z`);

  function store(seenAt: Date | null): NotificationStore & { seen: Date | null } {
    return {
      seen: seenAt,
      activity: async () => [
        {
          id: "e1", type: "STATUS_CHANGED", actorId: manager.id, actorName: "manager",
          assigneeId: null, toStatus: "IN_PROGRESS", note: null, createdAt: at("31T10:00:00"),
          report, viewerSupports: false,
        },
      ],
      // Sitting as new for three days: past the 48 h deadline.
      openReports: async () => [{ report, status: "NEW", statusSince: at("29T08:00:00") }],
      async seenAt() {
        return this.seen;
      },
      async markSeen(_userId, seenAt) {
        this.seen = seenAt;
      },
    };
  }

  it("keeps what came before the last visit but no longer counts it", async () => {
    const result = await new GetNotifications(store(at("31T12:00:00")), clock).execute(admin);

    expect(result.items).toMatchObject([{ kind: "OVERDUE", unread: false }]);
    expect(result.unreadCount).toBe(0);
  });

  it("raises an overdue report and clears it once seen", async () => {
    const inbox = store(null);
    const before = await new GetNotifications(inbox, clock).execute(manager);
    await new MarkNotificationsSeen(inbox, clock).execute(manager);
    const after = await new GetNotifications(inbox, clock).execute(manager);

    expect(before.items.map(({ kind }) => kind)).toEqual(["OVERDUE"]);
    expect(before.unreadCount).toBe(1);
    expect(after.unreadCount).toBe(0);
  });

  it("tells the author about a change made by someone else", async () => {
    const result = await new GetNotifications(store(null), clock).execute(user);

    expect(result.items).toMatchObject([{ kind: "STATUS_CHANGED", unread: true }]);
  });
});
