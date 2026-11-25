import "server-only";
import { LogIn } from "@/application/auth/log-in";
import { LogInWithGoogle } from "@/application/auth/log-in-with-google";
import { RegisterUser } from "@/application/auth/register-user";
import { GetSessionUser, LogOut } from "@/application/auth/session-queries";
import { GetNotifications, MarkNotificationsSeen } from "@/application/notifications/notifications";
import type { Clock } from "@/application/ports";
import { CreateReport } from "@/application/reports/create-report";
import { GetReport } from "@/application/reports/get-report";
import {
  AddComment,
  AdvanceReport,
  AssignReport,
  SupportReport,
} from "@/application/reports/report-commands";
import {
  FindSimilarReports,
  GetCampusPulse,
  GetPhoto,
  GetStatistics,
} from "@/application/reports/report-insights";
import { SearchReports } from "@/application/reports/search-reports";
import { ChangeUserRole, ListUsers } from "@/application/users/manage-users";
import { DrizzleNotificationStore } from "@/infrastructure/db/drizzle-notification-store";
import { DrizzleReportReader } from "@/infrastructure/db/drizzle-report-reader";
import { DrizzleReportRepository } from "@/infrastructure/db/drizzle-report-repository";
import { DrizzleSessionStore } from "@/infrastructure/db/drizzle-session-store";
import { DrizzleUserRepository } from "@/infrastructure/db/drizzle-user-repository";
import { ScryptPasswordHasher } from "@/infrastructure/security/scrypt-password-hasher";

const clock: Clock = { now: () => new Date() };
const hasher = new ScryptPasswordHasher();
const users = new DrizzleUserRepository();
const sessions = new DrizzleSessionStore();
const reports = new DrizzleReportRepository();
const reader = new DrizzleReportReader();
const notifications = new DrizzleNotificationStore();

/** Composition root: the only place that knows which adapter fills which port. */
export const useCases = {
  registerUser: new RegisterUser(users, hasher),
  logIn: new LogIn(users, hasher, sessions, clock),
  logInWithGoogle: new LogInWithGoogle(users, sessions, clock),
  logOut: new LogOut(sessions),
  getSessionUser: new GetSessionUser(sessions, clock),

  listUsers: new ListUsers(users),
  changeUserRole: new ChangeUserRole(users),

  createReport: new CreateReport(reports, clock),
  searchReports: new SearchReports(reader, clock),
  getReport: new GetReport(reader, users, clock),
  supportReport: new SupportReport(reports),
  assignReport: new AssignReport(reports, users, clock),
  advanceReport: new AdvanceReport(reports, clock),
  addComment: new AddComment(reports, clock),

  findSimilarReports: new FindSimilarReports(reader),
  getStatistics: new GetStatistics(reader, clock),
  getCampusPulse: new GetCampusPulse(reader),
  getPhoto: new GetPhoto(reader),

  getNotifications: new GetNotifications(notifications, clock),
  markNotificationsSeen: new MarkNotificationsSeen(notifications, clock),
};
