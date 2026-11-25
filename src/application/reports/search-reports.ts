import { overdueSince } from "@/domain/report/escalation";
import { computeImpact } from "@/domain/report/impact";
import type { Clock, ReportReader } from "../ports";
import type { RankedReport, ReportFilters } from "../read-models";

const PAGE_SIZE = 12;

export type ReportSort = "impact" | "recent";

export type SearchReportsInput = {
  filters: ReportFilters;
  sort: ReportSort;
  page: number;
  viewerId: string;
};

const COMPARATORS: Record<ReportSort, (a: RankedReport, b: RankedReport) => number> = {
  impact: (a, b) => b.impact.score - a.impact.score,
  recent: (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
};

export class SearchReports {
  constructor(
    private readonly reader: ReportReader,
    private readonly clock: Clock,
  ) {}

  /** Sorting happens here because the impact score is a domain rule, not a SQL column. */
  async execute({ filters, sort, page, viewerId }: SearchReportsInput) {
    const now = this.clock.now();
    const reports = await this.reader.search(filters, viewerId);
    const ranked = reports
      .map((report) => ({ ...report, impact: computeImpact(report, now), overdueSince: overdueSince(report, now) }))
      .sort(COMPARATORS[sort]);

    const pageCount = Math.max(1, Math.ceil(ranked.length / PAGE_SIZE));
    const currentPage = Math.min(Math.max(1, page), pageCount);

    return {
      items: ranked.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
      total: ranked.length,
      page: currentPage,
      pageCount,
    };
  }
}
