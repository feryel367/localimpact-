import type { ReportStatus } from "../report/catalog";
import type { OpenStatus } from "../report/escalation";
import type { Actor } from "../user/user";

export const NOTIFICATION_LIMIT = 20;

export type NotificationKind =
  | "NEW_REPORT"
  | "ASSIGNED"
  | "TAKEN_IN_CHARGE"
  | "STATUS_CHANGED"
  | "SUPPORTED_RESOLVED"
  | "COMMENTED"
  | "OVERDUE";

export type ReportRef = {
  id: string;
  number: number;
  title: string;
  authorId: string;
  assigneeId: string | null;
};

/** Something someone did on a report: a line of its history or a comment. */
export type Activity = {
  id: string;
  type: "CREATED" | "ASSIGNED" | "STATUS_CHANGED" | "COMMENTED";
  actorId: string;
  actorName: string;
  assigneeId: string | null;
  toStatus: ReportStatus | null;
  note: string | null;
  createdAt: Date;
  report: ReportRef;
  viewerSupports: boolean;
};

export type OverdueReport = {
  report: ReportRef;
  status: OpenStatus;
  overdueSince: Date;
};

export type Notification = {
  id: string;
  kind: NotificationKind;
  report: Pick<ReportRef, "id" | "number" | "title">;
  actorName: string | null;
  status: ReportStatus | null;
  note: string | null;
  createdAt: Date;
};

/** Who hears about what. Nobody is notified of their own actions. */
function kindOf(activity: Activity, viewer: Actor): NotificationKind | null {
  if (activity.actorId === viewer.id) return null;

  const isAuthor = activity.report.authorId === viewer.id;
  const handlesIt = activity.report.assigneeId === viewer.id;

  switch (activity.type) {
    case "CREATED":
      return viewer.role === "ADMIN" ? "NEW_REPORT" : null;
    case "ASSIGNED":
      if (activity.assigneeId === viewer.id) return "ASSIGNED";
      return isAuthor ? "TAKEN_IN_CHARGE" : null;
    case "STATUS_CHANGED":
      if (isAuthor || handlesIt) return "STATUS_CHANGED";
      return activity.viewerSupports && activity.toStatus === "RESOLVED" ? "SUPPORTED_RESOLVED" : null;
    case "COMMENTED":
      return isAuthor || handlesIt ? "COMMENTED" : null;
  }
}

/** Administrators watch every late report; a manager only the ones they handle. */
const watchesDelay = (overdue: OverdueReport, viewer: Actor) =>
  viewer.role === "ADMIN" || (viewer.role === "MANAGER" && overdue.report.assigneeId === viewer.id);

const refOf = ({ id, number, title }: ReportRef) => ({ id, number, title });

export function notificationsFor(viewer: Actor, activity: Activity[], overdue: OverdueReport[]): Notification[] {
  const fromActivity = activity.flatMap((item): Notification[] => {
    const kind = kindOf(item, viewer);
    if (!kind) return [];
    return [
      {
        id: item.id,
        kind,
        report: refOf(item.report),
        actorName: item.actorName,
        status: item.toStatus,
        note: item.note,
        createdAt: item.createdAt,
      },
    ];
  });

  const fromDelays = overdue
    .filter((item) => watchesDelay(item, viewer))
    .map((item): Notification => ({
      id: `overdue:${item.report.id}:${item.status}`,
      kind: "OVERDUE",
      report: refOf(item.report),
      actorName: null,
      status: item.status,
      note: null,
      createdAt: item.overdueSince,
    }));

  return [...fromActivity, ...fromDelays]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, NOTIFICATION_LIMIT);
}
