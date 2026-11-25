import type { Notification } from "@/domain/notification/notification";
import { ESCALATION_HOURS, type OpenStatus } from "@/domain/report/escalation";
import { formatDeadline, STATUS_LABELS } from "./labels";

/** A notification as it travels to the browser: dates become ISO strings. */
export type NotificationView = Omit<Notification, "createdAt"> & { createdAt: string; unread: boolean };

export type Inbox = { items: NotificationView[]; unreadCount: number };

export const toInbox = ({ items, unreadCount }: { items: (Notification & { unread: boolean })[]; unreadCount: number }): Inbox => ({
  items: items.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
  unreadCount,
});

/** The sentence shown for a notification, written from the reader's point of view. */
export function describeNotification({ kind, actorName, status }: NotificationView) {
  const statusLabel = status ? `« ${STATUS_LABELS[status]} »` : "";

  switch (kind) {
    case "NEW_REPORT":
      return `${actorName} a créé un signalement`;
    case "ASSIGNED":
      return `${actorName} vous a attribué ce signalement`;
    case "TAKEN_IN_CHARGE":
      return `Votre signalement est confié à un responsable (${actorName})`;
    case "STATUS_CHANGED":
      return status === "RESOLVED" ? `${actorName} a résolu le signalement` : `${actorName} l’a passé en ${statusLabel}`;
    case "SUPPORTED_RESOLVED":
      return "Un problème que vous soutenez est résolu";
    case "COMMENTED":
      return `${actorName} a commenté`;
    case "OVERDUE":
      return `En retard : plus de ${formatDeadline(ESCALATION_HOURS[status as OpenStatus])} en ${statusLabel}`;
  }
}
