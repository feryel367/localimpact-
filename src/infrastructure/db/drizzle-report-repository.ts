import { and, eq, sql } from "drizzle-orm";
import type { NewComment, ReportRepository } from "@/application/ports";
import { DomainError } from "@/domain/errors";
import type { Photo } from "@/domain/report/photo";
import { Report, type ReportEvent } from "@/domain/report/report";
import { db } from "./client";
import { comments, photos, reportEvents, reports, supports } from "./schema";

export class DrizzleReportRepository implements ReportRepository {
  async byId(id: string) {
    const [row] = await db.select().from(reports).where(eq(reports.id, id)).limit(1);
    return row ? Report.restore(row) : null;
  }

  async insert(report: Report, event: ReportEvent, photo: Photo | null) {
    await db.transaction(async (tx) => {
      if (photo) await tx.insert(photos).values(photo);
      await tx.insert(reports).values({ ...report.snapshot, photoId: photo?.id ?? null });
      await tx.insert(reportEvents).values(event);
    });
  }

  /** The version check stops two people from overwriting each other's change. */
  async update(report: Report, event: ReportEvent) {
    const { id, version, status, assigneeId, resolutionNote, resolvedAt } = report.snapshot;

    await db.transaction(async (tx) => {
      const updated = await tx
        .update(reports)
        .set({ status, assigneeId, resolutionNote, resolvedAt, version: sql`${reports.version} + 1` })
        .where(and(eq(reports.id, id), eq(reports.version, version)))
        .returning({ id: reports.id });

      if (updated.length === 0) {
        throw new DomainError("CONCURRENT_UPDATE", "Ce signalement vient d’être modifié. Rechargez la page.");
      }
      await tx.insert(reportEvents).values(event);
    });
  }

  async addSupport(reportId: string, userId: string) {
    const added = await db
      .insert(supports)
      .values({ reportId, userId })
      .onConflictDoNothing()
      .returning({ reportId: supports.reportId });
    return added.length === 1;
  }

  async addComment(comment: NewComment) {
    await db.insert(comments).values(comment);
  }
}
