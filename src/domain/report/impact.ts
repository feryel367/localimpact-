import type { Category, ReportStatus } from "./catalog";

const POINTS_PER_SUPPORT = 6;
const MAX_SUPPORT_POINTS = 54;
const MAX_AGE_POINTS = 16;
const MS_PER_DAY = 86_400_000;

/** Reflects how much a problem blocks people, accessibility first. */
const CATEGORY_POINTS: Record<Category, number> = {
  ACCESSIBILITY: 30,
  LIGHTING: 20,
  EQUIPMENT: 15,
  IT: 15,
  CLEANLINESS: 10,
  OTHER: 5,
};

export type ImpactFactor = "SUPPORTS" | "CATEGORY" | "AGE";

export type Impact = {
  score: number;
  factors: { factor: ImpactFactor; points: number }[];
};

type ImpactInput = {
  status: ReportStatus;
  category: Category;
  supportCount: number;
  createdAt: Date;
};

/**
 * A 0-100 priority that can always be explained to the people who reported the
 * problem, because it is the plain sum of the returned factors.
 */
export function computeImpact(report: ImpactInput, now: Date): Impact {
  if (report.status === "RESOLVED") return { score: 0, factors: [] };

  const daysOpen = Math.max(0, Math.floor((now.getTime() - report.createdAt.getTime()) / MS_PER_DAY));
  const factors = [
    { factor: "SUPPORTS" as const, points: Math.min(report.supportCount * POINTS_PER_SUPPORT, MAX_SUPPORT_POINTS) },
    { factor: "CATEGORY" as const, points: CATEGORY_POINTS[report.category] },
    { factor: "AGE" as const, points: Math.min(daysOpen, MAX_AGE_POINTS) },
  ];

  return { score: factors.reduce((total, { points }) => total + points, 0), factors };
}
