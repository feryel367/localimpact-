import { and, asc, count, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { ReportReader } from "@/application/ports";
import type { CampusPulse, ReportFilters } from "@/application/read-models";
import { db } from "./client";
import { comments, photos, reportEvents, reports, supports, users } from "./schema";

const MAX_SEARCH_RESULTS = 500;
const TICKER_SIZE = 8;

const isOpen = ne(reports.status, "RESOLVED");
const supportCount = db.$count(supports, eq(supports.reportId, reports.id));

/** The last status change, or the creation for a report never moved forward. */
export const statusSince = sql<Date>`coalesce((select max(${reportEvents.createdAt}) from ${reportEvents} where ${reportEvents.reportId} = ${reports.id} and ${reportEvents.type} = 'STATUS_CHANGED'), ${reports.createdAt})`.mapWith(reports.createdAt);

export const supportedBy = (viewerId: string) =>
  sql<boolean>`exists (select 1 from ${supports} where ${supports.reportId} = ${reports.id} and ${supports.userId} = ${viewerId})`;

function toWhere({ query, category, place, status }: ReportFilters) {
  // Escaped so that a user typing "%" searches for that character, not a wildcard.
  const search = query?.trim().replace(/[\\%_]/g, "\\$&");
  return and(
    category ? eq(reports.category, category) : undefined,
    place ? eq(reports.place, place) : undefined,
    status ? eq(reports.status, status) : undefined,
    search ? or(ilike(reports.title, `%${search}%`), ilike(reports.description, `%${search}%`)) : undefined,
  );
}

export class DrizzleReportReader implements ReportReader {
  search(filters: ReportFilters, viewerId: string) {
    return db
      .select({
        id: reports.id,
        number: reports.number,
        title: reports.title,
        description: reports.description,
        category: reports.category,
        place: reports.place,
        status: reports.status,
        createdAt: reports.createdAt,
        photoId: reports.photoId,
        supportCount,
        supportedByViewer: supportedBy(viewerId),
        statusSince,
      })
      .from(reports)
      .where(toWhere(filters))
      .orderBy(desc(reports.createdAt))
      .limit(MAX_SEARCH_RESULTS);
  }

  async details(id: string, viewerId: string) {
    const author = alias(users, "author");
    const assignee = alias(users, "assignee");
    const actor = alias(users, "actor");
    const eventAssignee = alias(users, "event_assignee");

    const [[row], history, thread] = await Promise.all([
      db
        .select({
          report: reports,
          authorName: author.name,
          assigneeName: assignee.name,
          supportCount,
          supportedByViewer: supportedBy(viewerId),
          statusSince,
        })
        .from(reports)
        .innerJoin(author, eq(reports.authorId, author.id))
        .leftJoin(assignee, eq(reports.assigneeId, assignee.id))
        .where(eq(reports.id, id))
        .limit(1),
      db
        .select({ event: reportEvents, actorName: actor.name, assigneeName: eventAssignee.name })
        .from(reportEvents)
        .innerJoin(actor, eq(reportEvents.actorId, actor.id))
        .leftJoin(eventAssignee, eq(reportEvents.assigneeId, eventAssignee.id))
        .where(eq(reportEvents.reportId, id))
        .orderBy(asc(reportEvents.createdAt)),
      db
        .select({ id: comments.id, body: comments.body, createdAt: comments.createdAt, authorName: users.name })
        .from(comments)
        .innerJoin(users, eq(comments.authorId, users.id))
        .where(eq(comments.reportId, id))
        .orderBy(asc(comments.createdAt)),
    ]);
    if (!row) return null;

    const { report, ...names } = row;
    return {
      ...report,
      ...names,
      history: history.map(({ event, ...actorNames }) => ({ ...event, ...actorNames })),
      comments: thread,
    };
  }

  openReports() {
    return db
      .select({
        id: reports.id,
        number: reports.number,
        title: reports.title,
        place: reports.place,
        supportCount,
      })
      .from(reports)
      .where(isOpen);
  }

  statisticsRows() {
    return db
      .select({
        status: reports.status,
        category: reports.category,
        createdAt: reports.createdAt,
        resolvedAt: reports.resolvedAt,
        statusSince,
      })
      .from(reports);
  }

  async pulse(): Promise<CampusPulse> {
    const [openGroups, resolvedCount, latest] = await Promise.all([
      db.select({ place: reports.place, total: count() }).from(reports).where(isOpen).groupBy(reports.place),
      db.$count(reports, eq(reports.status, "RESOLVED")),
      db
        .select({ number: reports.number, title: reports.title, place: reports.place })
        .from(reports)
        .where(isOpen)
        .orderBy(desc(reports.createdAt))
        .limit(TICKER_SIZE),
    ]);

    return {
      openByPlace: Object.fromEntries(openGroups.map(({ place, total }) => [place, total])),
      openCount: openGroups.reduce((sum, { total }) => sum + total, 0),
      resolvedCount,
      latest,
    };
  }

  async photo(id: string) {
    const [photo] = await db.select().from(photos).where(eq(photos.id, id)).limit(1);
    return photo ?? null;
  }
}
