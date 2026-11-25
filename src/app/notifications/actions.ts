"use server";

import { useCases } from "@/container";
import { requireUser } from "@/lib/session";

/** Called when the bell is opened: everything listed so far counts as seen. */
export async function markNotificationsSeenAction() {
  const user = await requireUser();
  await useCases.markNotificationsSeen.execute(user);
}
