import { DomainError } from "@/domain/errors";
import type { Clock, PasswordHasher, SessionStore, UserRepository } from "../ports";
import { openSession } from "./open-session";

const invalidCredentials = () =>
  new DomainError("INVALID_CREDENTIALS", "Email ou mot de passe incorrect.");

export class LogIn {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly sessions: SessionStore,
    private readonly clock: Clock,
  ) {}

  async execute(email: string, password: string) {
    const account = await this.users.accountByEmail(email.trim().toLowerCase());

    if (!account?.passwordHash) {
      // Costs as much as a verification, so timing does not reveal registered emails.
      await this.hasher.hash(password);
      throw invalidCredentials();
    }
    if (!(await this.hasher.verify(password, account.passwordHash))) {
      throw invalidCredentials();
    }

    return openSession(this.sessions, this.clock, account.id);
  }
}
