import { asc, eq } from "drizzle-orm";
import type { UserAccount, UserRepository } from "@/application/ports";
import { DomainError } from "@/domain/errors";
import type { Role } from "@/domain/user/user";
import { db } from "./client";
import { users } from "./schema";

export const publicUser = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
};

export class DrizzleUserRepository implements UserRepository {
  async byId(id: string) {
    const [user] = await db.select(publicUser).from(users).where(eq(users.id, id)).limit(1);
    return user ?? null;
  }

  async accountByEmail(email: string) {
    const [account] = await db
      .select({ ...publicUser, passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return account ?? null;
  }

  async insert(account: UserAccount) {
    const inserted = await db
      .insert(users)
      .values(account)
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id });

    if (inserted.length === 0) {
      throw new DomainError("EMAIL_TAKEN", "Cet email est déjà utilisé.");
    }
  }

  async changeRole(id: string, role: Role) {
    await db.update(users).set({ role }).where(eq(users.id, id));
  }

  all() {
    return db.select(publicUser).from(users).orderBy(asc(users.name));
  }

  managers() {
    return db.select(publicUser).from(users).where(eq(users.role, "MANAGER")).orderBy(asc(users.name));
  }
}
