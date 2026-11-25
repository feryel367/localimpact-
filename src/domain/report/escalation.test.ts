import { describe, expect, it } from "vitest";
import { overdueSince } from "./escalation";

const now = new Date("2026-01-20T12:00:00Z");
const hoursAgo = (hours: number) => new Date(now.getTime() - hours * 3_600_000);

describe("overdueSince", () => {
  it("leaves a report on time until its deadline", () => {
    expect(overdueSince({ status: "NEW", statusSince: hoursAgo(47) }, now)).toBeNull();
  });

  it("dates the delay from the deadline, not from now", () => {
    expect(overdueSince({ status: "NEW", statusSince: hoursAgo(50) }, now)).toEqual(hoursAgo(2));
  });

  it("gives work in progress more time than an untouched report", () => {
    expect(overdueSince({ status: "IN_PROGRESS", statusSince: hoursAgo(100) }, now)).toBeNull();
    expect(overdueSince({ status: "IN_PROGRESS", statusSince: hoursAgo(170) }, now)).toEqual(hoursAgo(2));
  });

  it("never flags a resolved report", () => {
    expect(overdueSince({ status: "RESOLVED", statusSince: hoursAgo(1000) }, now)).toBeNull();
  });
});
