import type { Clock, SessionStore } from "../ports";
import { hashSessionToken, newSessionToken } from "./session-token";

const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/** Every sign-in method ends here, so the app has a single kind of session. */
export async function openSession(sessions: SessionStore, clock: Clock, userId: string) {
  const token = newSessionToken();
  const expiresAt = new Date(clock.now().getTime() + SESSION_DURATION_MS);
  await sessions.create(await hashSessionToken(token), userId, expiresAt);

  return { token, expiresAt };
}
