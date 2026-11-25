import { useCases } from "@/container";
import { toInbox } from "@/lib/notification-text";
import { getCurrentUser } from "@/lib/session";

/** Polled by the bell in the header: always fresh and only for the signed-in user. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Non connecté." }, { status: 401 });

  const inbox = toInbox(await useCases.getNotifications.execute(user));
  return Response.json(inbox, { headers: { "Cache-Control": "private, no-store" } });
}
