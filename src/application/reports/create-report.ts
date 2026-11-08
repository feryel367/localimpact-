import { createPhoto } from "@/domain/report/photo";
import { Report, type NewReport } from "@/domain/report/report";
import type { Clock, ReportRepository } from "../ports";

export type CreateReportInput = NewReport & { photoBytes: Uint8Array | null };

export class CreateReport {
  constructor(
    private readonly reports: ReportRepository,
    private readonly clock: Clock,
  ) {}

  async execute({ photoBytes, ...input }: CreateReportInput) {
    const { report, event } = Report.create(input, this.clock.now());
    const photo = photoBytes ? createPhoto(photoBytes) : null;

    await this.reports.insert(report, event, photo);
    return { id: report.snapshot.id };
  }
}
