import { DomainError } from "@/domain/errors";
import type { Photo } from "@/domain/report/photo";
import { Report, type ReportEvent, type ReportState } from "@/domain/report/report";
import type { Role, User } from "@/domain/user/user";
import type {
  Clock,
  NewComment,
  PasswordHasher,
  ReportRepository,
  SessionStore,
  UserAccount,
  UserRepository,
} from "../ports";

export const fixedClock = (now: Date): Clock => ({ now: () => now });

export const fakeHasher: PasswordHasher = {
  hash: async (password) => `hashed:${password}`,
  verify: async (password, hash) => hash === `hashed:${password}`,
};

export class FakeUsers implements UserRepository {
  readonly accounts: UserAccount[] = [];

  async byId(id: string) {
    return this.accounts.find((account) => account.id === id) ?? null;
  }
  async accountByEmail(email: string) {
    return this.accounts.find((account) => account.email === email) ?? null;
  }
  async insert(account: UserAccount) {
    if (await this.accountByEmail(account.email)) {
      throw new DomainError("EMAIL_TAKEN", "Cet email est déjà utilisé.");
    }
    this.accounts.push(account);
  }
  async changeRole(id: string, role: Role) {
    const account = this.accounts.find((candidate) => candidate.id === id);
    if (account) account.role = role;
  }
  async all() {
    return this.accounts;
  }
  async managers() {
    return this.accounts.filter(({ role }) => role === "MANAGER");
  }
}

export class FakeSessions implements SessionStore {
  readonly sessions = new Map<string, { user: User; expiresAt: Date }>();

  constructor(private readonly users: FakeUsers) {}

  async create(tokenHash: string, userId: string, expiresAt: Date) {
    const user = await this.users.byId(userId);
    if (user) this.sessions.set(tokenHash, { user, expiresAt });
  }
  async userOf(tokenHash: string, now: Date) {
    const session = this.sessions.get(tokenHash);
    return session && session.expiresAt > now ? session.user : null;
  }
  async remove(tokenHash: string) {
    this.sessions.delete(tokenHash);
  }
}

export class FakeReports implements ReportRepository {
  readonly states = new Map<string, ReportState>();
  readonly events: ReportEvent[] = [];
  readonly photos: Photo[] = [];
  readonly comments: NewComment[] = [];
  readonly supports = new Set<string>();

  async byId(id: string) {
    const state = this.states.get(id);
    return state ? Report.restore(state) : null;
  }
  async insert(report: Report, event: ReportEvent, photo: Photo | null) {
    this.states.set(report.snapshot.id, report.snapshot);
    this.events.push(event);
    if (photo) this.photos.push(photo);
  }
  async update(report: Report, event: ReportEvent) {
    this.states.set(report.snapshot.id, report.snapshot);
    this.events.push(event);
  }
  async addSupport(reportId: string, userId: string) {
    const key = `${reportId}:${userId}`;
    if (this.supports.has(key)) return false;
    this.supports.add(key);
    return true;
  }
  async addComment(comment: NewComment) {
    this.comments.push(comment);
  }
}
