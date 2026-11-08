import type { PasswordHasher, UserRepository } from "../ports";

export type RegisterUserInput = { name: string; email: string; password: string };

export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  /** Everyone signs up as a regular user: only an administrator can grant a role. */
  async execute({ name, email, password }: RegisterUserInput) {
    await this.users.insert({
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: "USER",
      passwordHash: await this.hasher.hash(password),
    });
  }
}
