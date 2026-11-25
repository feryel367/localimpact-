import type { Activity, ReportRef } from "@/domain/notification/notification";
import type { Photo } from "@/domain/report/photo";
import type { ReportStatus } from "@/domain/report/catalog";
import type { Report, ReportEvent } from "@/domain/report/report";
import type { StatisticsRow } from "@/domain/report/statistics";
import type { Role, User } from "@/domain/user/user";
import type {
  CampusPulse,
  ReportDetails,
  ReportFilters,
  ReportSummary,
  SimilarReport,
} from "./read-models";

export interface Clock {
  now(): Date;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, hash: string): Promise<boolean>;
}

/** `passwordHash` is null for accounts created through Google. */
export type UserAccount = User & { passwordHash: string | null };

export interface UserRepository {
  byId(id: string): Promise<User | null>;
  accountByEmail(email: string): Promise<UserAccount | null>;
  /** @throws DomainError EMAIL_TAKEN when the email is already registered. */
  insert(account: UserAccount): Promise<void>;
  changeRole(id: string, role: Role): Promise<void>;
  all(): Promise<User[]>;
  managers(): Promise<User[]>;
}

export interface SessionStore {
  create(tokenHash: string, userId: string, expiresAt: Date): Promise<void>;
  /** The session's owner, or null when the session is unknown or expired. */
  userOf(tokenHash: string, now: Date): Promise<User | null>;
  remove(tokenHash: string): Promise<void>;
}

export type NewComment = {
  id: string;
  reportId: string;
  authorId: string;
  body: string;
  createdAt: Date;
};

export interface ReportRepository {
  byId(id: string): Promise<Report | null>;
  insert(report: Report, event: ReportEvent, photo: Photo | null): Promise<void>;
  /** @throws DomainError CONCURRENT_UPDATE when the report changed since it was loaded. */
  update(report: Report, event: ReportEvent): Promise<void>;
  /** @returns false when this user already supports the report. */
  addSupport(reportId: string, userId: string): Promise<boolean>;
  addComment(comment: NewComment): Promise<void>;
}

/** Read side: flat views for the screens, with no business decision in them. */
export interface ReportReader {
  search(filters: ReportFilters, viewerId: string): Promise<ReportSummary[]>;
  details(id: string, viewerId: string): Promise<ReportDetails | null>;
  openReports(): Promise<SimilarReport[]>;
  statisticsRows(): Promise<StatisticsRow[]>;
  pulse(): Promise<CampusPulse>;
  photo(id: string): Promise<Photo | null>;
}

export type OpenReportStatus = { report: ReportRef; status: ReportStatus; statusSince: Date };

/** Notifications are computed from what already happened; only the read marker is written. */
export interface NotificationStore {
  /**
   * Events and comments since `since` on reports the viewer wrote, handles or supports,
   * plus every report creation. The domain decides which of them concern the viewer.
   */
  activity(viewerId: string, since: Date): Promise<Activity[]>;
  openReports(): Promise<OpenReportStatus[]>;
  seenAt(userId: string): Promise<Date | null>;
  markSeen(userId: string, at: Date): Promise<void>;
}
