import { CATEGORIES, REPORT_STATUSES, type Category, type ReportStatus } from "./catalog";

const MS_PER_HOUR = 3_600_000;

export type StatisticsRow = {
  status: ReportStatus;
  category: Category;
  createdAt: Date;
  resolvedAt: Date | null;
};

export type Statistics = {
  total: number;
  byStatus: Record<ReportStatus, number>;
  byCategory: { category: Category; count: number; averageResolutionHours: number | null }[];
  averageResolutionHours: number | null;
};

const average = (values: number[]) =>
  values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;

const resolutionHours = (rows: StatisticsRow[]) =>
  rows.flatMap(({ createdAt, resolvedAt }) =>
    resolvedAt ? [(resolvedAt.getTime() - createdAt.getTime()) / MS_PER_HOUR] : [],
  );

export function computeStatistics(rows: StatisticsRow[]): Statistics {
  const byStatus = Object.fromEntries(
    REPORT_STATUSES.map((status) => [status, rows.filter((row) => row.status === status).length]),
  ) as Record<ReportStatus, number>;

  const byCategory = CATEGORIES.map((category) => {
    const inCategory = rows.filter((row) => row.category === category);
    return {
      category,
      count: inCategory.length,
      averageResolutionHours: average(resolutionHours(inCategory)),
    };
  });

  return {
    total: rows.length,
    byStatus,
    byCategory,
    averageResolutionHours: average(resolutionHours(rows)),
  };
}
