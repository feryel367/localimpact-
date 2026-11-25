import { notificationsFor, type OverdueReport } from "@/domain/notification/notification";
import { overdueSince } from "@/domain/report/escalation";
import type { Actor } from "@/domain/user/user";
import type { Clock, NotificationStore } from "../ports";

/** Older activity is history, not news. */
const WINDOW_MS = 30 * 86_400_000;

export class GetNotifications {
  constructor(
    private readonly store: NotificationStore,
    private readonly clock: Clock,
  ) {}

  async execute(viewer: Actor) {
    const now = this.clock.now();
    const [activity, open, seenAt] = await Promise.all([
      this.store.activity(viewer.id, new Date(now.getTime() - WINDOW_MS)),
      this.store.openReports(),
      this.store.seenAt(viewer.id),
    ]);

    const overdue = open.flatMap(({ report, status, statusSince }): OverdueReport[] => {
      const since = overdueSince({ status, statusSince }, now);
      return since && status !== "RESOLVED" ? [{ report, status, overdueSince: since }] : [];
    });

    const items = notificationsFor(viewer, activity, overdue).map((notification) => ({
      ...notification,
      unread: seenAt === null || notification.createdAt > seenAt,
    }));
    return { items, unreadCount: items.filter(({ unread }) => unread).length };
  }
}

export class MarkNotificationsSeen {
  constructor(
    private readonly store: NotificationStore,
    private readonly clock: Clock,
  ) {}

  execute(viewer: Actor) {
    return this.store.markSeen(viewer.id, this.clock.now());
  }
}
