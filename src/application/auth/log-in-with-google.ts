import type { Clock, SessionStore, UserRepository } from "../ports";
import { openSession } from "./open-session";

export type GoogleIdentity = { email: string; name: string };

export class LogInWithGoogle {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionStore,
    private readonly clock: Clock,
  ) {}

  /** Expects an email already verified by Google: the same email means the same account. */
  async execute(identity: GoogleIdentity) {
    const email = identity.email.trim().toLowerCase();
    const existing = await this.users.accountByEmail(email);
    const userId = existing?.id ?? (await this.createAccount(email, identity.name));

    return openSession(this.sessions, this.clock, userId);
  }

  private async createAccount(email: string, name: string) {
    const id = crypto.randomUUID();
    await this.users.insert({ id, email, name: name.trim(), role: "USER", passwordHash: null });
    return id;
  }
}
