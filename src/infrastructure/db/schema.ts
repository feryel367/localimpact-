import {
  customType,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { CATEGORIES, PLACES, REPORT_STATUSES } from "@/domain/report/catalog";
import { ROLES } from "@/domain/user/user";

const moment = (name: string) => timestamp(name, { withTimezone: true });
const bytea = customType<{ data: Uint8Array }>({ dataType: () => "bytea" });

export const roleEnum = pgEnum("role", ROLES);
export const categoryEnum = pgEnum("category", CATEGORIES);
export const placeEnum = pgEnum("place", PLACES);
export const statusEnum = pgEnum("report_status", REPORT_STATUSES);
export const eventTypeEnum = pgEnum("report_event_type", ["CREATED", "ASSIGNED", "STATUS_CHANGED"]);

export const users = pgTable("users", {
  id: uuid().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text("password_hash"),
  role: roleEnum().notNull().default("USER"),
  createdAt: moment("created_at").notNull().defaultNow(),
  // Notifications are derived from history and comments: only the read marker is stored.
  notificationsSeenAt: moment("notifications_seen_at"),
});

export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: moment("expires_at").notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

// Kept apart from reports so that listing reports never loads image bytes.
export const photos = pgTable("photos", {
  id: uuid().primaryKey(),
  bytes: bytea().notNull(),
  mimeType: text("mime_type").notNull(),
});

export const reports = pgTable(
  "reports",
  {
    id: uuid().primaryKey(),
    number: serial().notNull().unique(),
    title: text().notNull(),
    description: text().notNull(),
    category: categoryEnum().notNull(),
    place: placeEnum().notNull(),
    status: statusEnum().notNull().default("NEW"),
    authorId: uuid("author_id").notNull().references(() => users.id),
    assigneeId: uuid("assignee_id").references(() => users.id),
    resolutionNote: text("resolution_note"),
    photoId: uuid("photo_id").references(() => photos.id),
    version: integer().notNull().default(0),
    createdAt: moment("created_at").notNull(),
    resolvedAt: moment("resolved_at"),
  },
  (table) => [
    index("reports_status_idx").on(table.status),
    index("reports_category_idx").on(table.category),
    index("reports_place_idx").on(table.place),
    index("reports_created_at_idx").on(table.createdAt),
  ],
);

// The composite key is what guarantees one support per user, even under concurrent clicks.
export const supports = pgTable(
  "supports",
  {
    reportId: uuid("report_id").notNull().references(() => reports.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    createdAt: moment("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.reportId, table.userId] })],
);

export const reportEvents = pgTable(
  "report_events",
  {
    id: uuid().primaryKey(),
    reportId: uuid("report_id").notNull().references(() => reports.id, { onDelete: "cascade" }),
    type: eventTypeEnum().notNull(),
    actorId: uuid("actor_id").notNull().references(() => users.id),
    assigneeId: uuid("assignee_id").references(() => users.id),
    fromStatus: statusEnum("from_status"),
    toStatus: statusEnum("to_status"),
    note: text(),
    createdAt: moment("created_at").notNull(),
  },
  (table) => [index("report_events_report_idx").on(table.reportId, table.createdAt)],
);

export const comments = pgTable(
  "comments",
  {
    id: uuid().primaryKey(),
    reportId: uuid("report_id").notNull().references(() => reports.id, { onDelete: "cascade" }),
    authorId: uuid("author_id").notNull().references(() => users.id),
    body: text().notNull(),
    createdAt: moment("created_at").notNull(),
  },
  (table) => [index("comments_report_idx").on(table.reportId, table.createdAt)],
);
