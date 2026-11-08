export const ROLES = ["USER", "MANAGER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

/** Whoever performs an action: the only identity the rules need to know. */
export type Actor = { id: string; role: Role };

export type User = Actor & {
  name: string;
  email: string;
};

export const USER_RULES = {
  name: { min: 2, max: 60 },
  password: { min: 8, max: 72 },
} as const;

export const isStaff = (role: Role) => role === "MANAGER" || role === "ADMIN";
