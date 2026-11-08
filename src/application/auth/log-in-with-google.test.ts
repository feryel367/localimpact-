import { describe, expect, it } from "vitest";
import { FakeSessions, FakeUsers, fakeHasher, fixedClock } from "../testing/fakes";
import { LogIn } from "./log-in";
import { LogInWithGoogle } from "./log-in-with-google";
import { GetSessionUser } from "./session-queries";

const clock = fixedClock(new Date("2026-02-01T08:00:00Z"));

function setup() {
  const users = new FakeUsers();
  const sessions = new FakeSessions(users);
  return { users, sessions, google: new LogInWithGoogle(users, sessions, clock) };
}

describe("LogInWithGoogle", () => {
  it("creates a regular account the first time", async () => {
    const { users, google } = setup();
    await google.execute({ email: " Sara@Gmail.com ", name: "Sara" });

    expect(await users.accountByEmail("sara@gmail.com")).toMatchObject({
      role: "USER",
      passwordHash: null,
    });
  });

  it("reuses the account that already has this email, with its role", async () => {
    const { users, sessions, google } = setup();
    users.accounts.push({ id: "m", name: "M", email: "m@test.tn", role: "MANAGER", passwordHash: "x" });

    const { token } = await google.execute({ email: "m@test.tn", name: "Autre nom" });

    expect(users.accounts).toHaveLength(1);
    expect(await new GetSessionUser(sessions, clock).execute(token)).toMatchObject({ id: "m", role: "MANAGER" });
  });

  it("cannot be used as a password login afterwards", async () => {
    const { users, sessions, google } = setup();
    await google.execute({ email: "g@test.tn", name: "G" });

    await expect(
      new LogIn(users, fakeHasher, sessions, clock).execute("g@test.tn", "nimportequoi"),
    ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
  });
});
