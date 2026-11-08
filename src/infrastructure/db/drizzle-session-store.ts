import { and, eq, gt } from "drizzle-orm";
import type { SessionStore } from "@/application/ports";
import { db } from "./client";
import { publicUser } from "./drizzle-user-repository";
import { sessions, users } from "./schema";

export class DrizzleSessionStore implements SessionStore {
  async create(tokenHash: string, userId: string, expiresAt: Date) {
    await db.insert(sessions).values({ tokenHash, userId, expiresAt });
  }

  async userOf(tokenHash: string, now: Date) {
    const [user] = await db
      .select(publicUser)
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
      .limit(1);
    return user ?? null;
  }

  async remove(tokenHash: string) {
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }
}
