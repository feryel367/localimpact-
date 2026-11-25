"use client";

import { Popover } from "@base-ui/react/popover";
import { Bell, CircleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { markNotificationsSeenAction } from "@/app/notifications/actions";
import { Button } from "@/components/ui/button";
import { formatDate, formatNumber } from "@/lib/labels";
import { describeNotification, type Inbox } from "@/lib/notification-text";
import { cn } from "@/lib/utils";

const POLL_MS = 20_000;

/** Keeps the inbox fresh while the tab is visible, and right when the user comes back to it. */
function useInbox(initial: Inbox) {
  const [inbox, setInbox] = useState(initial);

  useEffect(() => {
    let cancelled = false;

    async function refresh() {
      if (document.hidden) return;
      const response = await fetch("/api/notifications", { cache: "no-store" }).catch(() => null);
      if (response?.ok && !cancelled) setInbox(await response.json());
    }

    const timer = setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return [inbox, setInbox] as const;
}

export function NotificationBell({ initial }: { initial: Inbox }) {
  const [inbox, setInbox] = useInbox(initial);
  const [open, setOpen] = useState(false);

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next && inbox.unreadCount > 0) {
      // The count drops at once; the highlight stays until the list is closed.
      setInbox((current) => ({ ...current, unreadCount: 0 }));
      void markNotificationsSeenAction();
    }
    if (!next) {
      setInbox((current) => ({ ...current, items: current.items.map((item) => ({ ...item, unread: false })) }));
    }
  }

  const { items, unreadCount } = inbox;
  const label = unreadCount > 0 ? `Notifications, ${unreadCount} non lues` : "Notifications";

  return (
    <Popover.Root open={open} onOpenChange={changeOpen}>
      <Popover.Trigger render={<Button variant="ghost" size="icon" className="relative" aria-label={label} />}>
        <Bell aria-hidden />
        {unreadCount > 0 && (
          <span
            key={unreadCount}
            className="stamp absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-foreground bg-signal px-1 font-mono text-[10px] font-bold"
            aria-hidden
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end" className="z-50">
          <Popover.Popup className="w-[min(24rem,calc(100vw-2rem))] origin-(--transform-origin) rounded-lg border-2 border-foreground bg-card hard-shadow transition-[transform,opacity] duration-150 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            <Popover.Title className="border-b-2 border-foreground px-4 py-2.5 font-heading text-lg font-extrabold">
              Notifications
            </Popover.Title>
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">Rien de nouveau pour le moment.</p>
            ) : (
              <ul className="max-h-[min(28rem,70vh)] divide-y divide-border/20 overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/reports/${item.report.id}`}
                      onClick={() => changeOpen(false)}
                      className={cn(
                        "flex gap-3 px-4 py-3 text-sm transition-colors hover:bg-secondary focus-visible:bg-secondary",
                        item.unread && "bg-volt/40",
                      )}
                    >
                      {item.kind === "OVERDUE" ? (
                        <CircleAlert className="mt-0.5 size-4 shrink-0 text-status-new" aria-hidden />
                      ) : (
                        <span
                          className={cn("mt-1.5 size-2 shrink-0 rounded-full", item.unread ? "bg-signal" : "bg-muted-foreground/40")}
                          aria-hidden
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{describeNotification(item)}</span>
                        <span className="block truncate text-muted-foreground">
                          <span className="font-mono text-xs">{formatNumber(item.report.number)}</span> {item.report.title}
                        </span>
                        <time dateTime={item.createdAt} className="font-mono text-xs text-muted-foreground">
                          {formatDate(new Date(item.createdAt))}
                        </time>
                      </span>
                      {item.unread && <span className="sr-only">(non lue)</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
