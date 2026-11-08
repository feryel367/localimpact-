import { DomainError } from "@/domain/errors";
import type { Actor, Role } from "@/domain/user/user";
import type { UserRepository } from "../ports";

function ensureAdmin(actor: Actor) {
  if (actor.role !== "ADMIN") {
    throw new DomainError("FORBIDDEN", "Cette action est réservée aux administrateurs.");
  }
}

export class ListUsers {
  constructor(private readonly users: UserRepository) {}

  async execute(actor: Actor) {
    ensureAdmin(actor);
    return this.users.all();
  }
}

export class ChangeUserRole {
  constructor(private readonly users: UserRepository) {}

  async execute(input: { userId: string; role: Role }, actor: Actor) {
    ensureAdmin(actor);
    if (input.userId === actor.id) {
      throw new DomainError("FORBIDDEN", "Vous ne pouvez pas modifier votre propre rôle.");
    }
    await this.users.changeRole(input.userId, input.role);
  }
}
