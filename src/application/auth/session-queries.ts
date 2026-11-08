import type { Clock, SessionStore } from "../ports";
import { hashSessionToken } from "./session-token";

export class GetSessionUser {
  constructor(
    private readonly sessions: SessionStore,
    private readonly clock: Clock,
  ) {}

  async execute(token: string) {
    return this.sessions.userOf(await hashSessionToken(token), this.clock.now());
  }
}

export class LogOut {
  constructor(private readonly sessions: SessionStore) {}

  async execute(token: string) {
    await this.sessions.remove(await hashSessionToken(token));
  }
}
