import { describe, expect, it } from "vitest";
import { computeImpact } from "./impact";
import { findSimilar, keywords } from "./similarity";
import { computeStatistics, type StatisticsRow } from "./statistics";

const now = new Date("2026-01-20T00:00:00Z");
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000);

describe("computeImpact", () => {
  const report = {
    status: "NEW" as const,
    category: "ACCESSIBILITY" as const,
    supportCount: 2,
    createdAt: daysAgo(5),
  };

  it("is the sum of its explained factors", () => {
    const impact = computeImpact(report, now);

    expect(impact.score).toBe(12 + 30 + 5);
    expect(impact.factors.map(({ points }) => points)).toEqual([12, 30, 5]);
  });

  it("never exceeds 100", () => {
    expect(computeImpact({ ...report, supportCount: 500, createdAt: daysAgo(900) }, now).score).toBe(100);
  });

  it("drops to zero once resolved", () => {
    expect(computeImpact({ ...report, status: "RESOLVED" }, now)).toEqual({ score: 0, factors: [] });
  });
});

describe("findSimilar", () => {
  const existing = [
    { id: "1", title: "Lampe cassée dans le couloir", place: "BLOCK_A" as const },
    { id: "2", title: "Wifi très lent à la bibliothèque", place: "LIBRARY" as const },
  ];

  it("ignores case, accents and stop words", () => {
    expect([...keywords("L'Éclairage de la salle")]).toEqual(["eclairage", "salle"]);
  });

  it("finds a report with the same words", () => {
    const matches = findSimilar({ title: "lampe cassee couloir", place: "BLOCK_B" }, existing);

    expect(matches.map(({ id }) => id)).toEqual(["1"]);
  });

  it("is more tolerant when the place is the same", () => {
    const draft = { title: "Le wifi ne marche plus du tout ici", place: "LIBRARY" as const };

    expect(findSimilar(draft, existing).map(({ id }) => id)).toEqual(["2"]);
    expect(findSimilar({ ...draft, place: "PARKING" }, existing)).toEqual([]);
  });

  it("returns nothing for an unrelated title", () => {
    expect(findSimilar({ title: "Fuite robinet", place: "BLOCK_A" }, existing)).toEqual([]);
  });
});

describe("computeStatistics", () => {
  const rows: StatisticsRow[] = [
    { status: "NEW", category: "IT", createdAt: daysAgo(1), resolvedAt: null, statusSince: daysAgo(1) },
    { status: "NEW", category: "OTHER", createdAt: daysAgo(3), resolvedAt: null, statusSince: daysAgo(3) },
    { status: "RESOLVED", category: "IT", createdAt: daysAgo(4), resolvedAt: daysAgo(3), statusSince: daysAgo(3) },
    { status: "RESOLVED", category: "LIGHTING", createdAt: daysAgo(4), resolvedAt: daysAgo(1), statusSince: daysAgo(1) },
  ];

  it("counts every report by status and category", () => {
    const statistics = computeStatistics(rows, now);

    expect(statistics.total).toBe(4);
    expect(statistics.byStatus).toEqual({ NEW: 2, ACKNOWLEDGED: 0, IN_PROGRESS: 0, RESOLVED: 2 });
    expect(statistics.byCategory.find(({ category }) => category === "IT")?.count).toBe(2);
  });

  it("averages the resolution delay over resolved reports only", () => {
    const statistics = computeStatistics(rows, now);

    expect(statistics.averageResolutionHours).toBe(48);
    expect(statistics.byCategory.find(({ category }) => category === "IT")?.averageResolutionHours).toBe(24);
  });

  it("counts the open reports past their deadline", () => {
    expect(computeStatistics(rows, now).overdue).toBe(1);
  });

  it("has no average when nothing is resolved", () => {
    expect(computeStatistics([], now).averageResolutionHours).toBeNull();
  });
});
