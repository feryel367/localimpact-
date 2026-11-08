export const CATEGORIES = [
  "ACCESSIBILITY",
  "LIGHTING",
  "EQUIPMENT",
  "IT",
  "CLEANLINESS",
  "OTHER",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const PLACES = [
  "ENTRANCE",
  "BLOCK_A",
  "BLOCK_B",
  "AMPHITHEATER",
  "LIBRARY",
  "LABS",
  "CAFETERIA",
  "SPORTS_HALL",
  "RESIDENCE",
  "PARKING",
] as const;
export type Place = (typeof PLACES)[number];

export const REPORT_STATUSES = [
  "NEW",
  "ACKNOWLEDGED",
  "IN_PROGRESS",
  "RESOLVED",
] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** The status that directly follows `status`, or null once the report is resolved. */
export function nextStatus(status: ReportStatus): ReportStatus | null {
  return REPORT_STATUSES[REPORT_STATUSES.indexOf(status) + 1] ?? null;
}
