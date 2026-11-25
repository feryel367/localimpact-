import { and, desc, eq, gte, ne, or } from "drizzle-orm";
import type { NotificationStore } from "@/application/ports";
import { db } from "./client";
import { statusSince, supportedBy } from "./drizzle-report-reader";
import { comments, reportEvents, reports, users } from "./schema";

/** Enough for a list of twenty once the domain has filtered out what is not for the viewer. */
const MAX_ROWS = 100;

const reportRef = {
  id: reports.id,
  number: reports.number,
  title: reports.title,
  authorId: reports.authorId,
  assigneeId: reports.assigneeId,
};

const linkedTo = (viewerId: string) =>
  or(eq(reports.authorId, viewerId), eq(reports.assigneeId, viewerId), supportedBy(viewerId));

export class DrizzleNotificationStore implements NotificationStore {
  async activity(viewerId: string, since: Date) {
    const [events, thread] = await Promise.all([
      db
        .select({
          id: reportEvents.id,
          type: reportEvents.type,
          actorId: reportEvents.actorId,
          actorName: users.name,
          assigneeId: reportEvents.assigneeId,
          toStatus: reportEvents.toStatus,
          note: reportEvents.note,
          createdAt: reportEvents.createdAt,
          report: reportRef,
          viewerSupports: supportedBy(viewerId),
        })
        .from(reportEvents)
        .innerJoin(reports, eq(reportEvents.reportId, reports.id))
        .innerJoin(users, eq(reportEvents.actorId, users.id))
        .where(and(gte(reportEvents.createdAt, since), or(linkedTo(viewerId), eq(reportEvents.type, "CREATED"))))
        .orderBy(desc(reportEvents.createdAt))
        .limit(MAX_ROWS),
      db
        .select({
          id: comments.id,
          actorId: comments.authorId,
          actorName: users.name,
          createdAt: comments.createdAt,
          report: reportRef,
          viewerSupports: supportedBy(viewerId),
        })
        .from(comments)
        .innerJoin(reports, eq(comments.reportId, reports.id))
        .innerJoin(users, eq(comments.authorId, users.id))
        .where(and(gte(comments.createdAt, since), linkedTo(viewerId)))
        .orderBy(desc(comments.createdAt))
        .limit(MAX_ROWS),
    ]);

    return [
      ...events,
      ...thread.map((comment) => ({
        ...comment,
        type: "COMMENTED" as const,
        assigneeId: null,
        toStatus: null,
        note: null,
      })),
    ];
  }

  openReports() {
    return db
      .select({ report: reportRef, status: reports.status, statusSince })
      .from(reports)
      .where(ne(reports.status, "RESOLVED"));
  }

  async seenAt(userId: string) {
    const [row] = await db
      .select({ seenAt: users.notificationsSeenAt })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return row?.seenAt ?? null;
  }

  async markSeen(userId: string, at: Date) {
    await db.update(users).set({ notificationsSeenAt: at }).where(eq(users.id, userId));
  }
}
