import type { Category, Place, ReportStatus } from "@/domain/report/catalog";
import type { Impact } from "@/domain/report/impact";
import type { ReportEvent, ReportState } from "@/domain/report/report";

export type ReportFilters = {
  query?: string;
  category?: Category;
  place?: Place;
  status?: ReportStatus;
};

export type ReportSummary = {
  id: string;
  number: number;
  title: string;
  description: string;
  category: Category;
  place: Place;
  status: ReportStatus;
  createdAt: Date;
  supportCount: number;
  supportedByViewer: boolean;
  photoId: string | null;
  /** When the report entered its current status. */
  statusSince: Date;
};

export type RankedReport = ReportSummary & { impact: Impact; overdueSince: Date | null };

export type HistoryEntry = ReportEvent & {
  actorName: string;
  assigneeName: string | null;
};

export type CommentView = {
  id: string;
  body: string;
  authorName: string;
  createdAt: Date;
};

export type ReportDetails = ReportState & {
  number: number;
  authorName: string;
  assigneeName: string | null;
  supportCount: number;
  supportedByViewer: boolean;
  photoId: string | null;
  statusSince: Date;
  history: HistoryEntry[];
  comments: CommentView[];
};

export type SimilarReport = {
  id: string;
  number: number;
  title: string;
  place: Place;
  supportCount: number;
};

export type CampusPulse = {
  openByPlace: Partial<Record<Place, number>>;
  openCount: number;
  resolvedCount: number;
  latest: { number: number; title: string; place: Place }[];
};
