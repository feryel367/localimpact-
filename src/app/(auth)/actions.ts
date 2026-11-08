"use server";

import { redirect } from "next/navigation";
import { useCases } from "@/container";
import { runAction, type ActionState } from "@/lib/action-state";
import { loginSchema, registerSchema } from "@/lib/schemas";
import { endSession, setSessionCookie } from "@/lib/session";

const HOME = "/reports";

/** Only same-site paths: "//evil.com" would otherwise send people to another website. */
function safeRedirectPath(value: FormDataEntryValue | null) {
  const path = typeof value === "string" ? value : "";
  return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\") ? path : HOME;
}

export async function logInAction(_state: ActionState, data: FormData) {
  const destination = safeRedirectPath(data.get("next"));

  const result = await runAction(loginSchema, Object.fromEntries(data), async ({ email, password }) => {
    const { token, expiresAt } = await useCases.logIn.execute(email, password);
    await setSessionCookie(token, expiresAt);
  });

  if (result.status === "success") redirect(destination);
  return result;
}

export async function registerAction(_state: ActionState, data: FormData) {
  const result = await runAction(registerSchema, Object.fromEntries(data), async (input) => {
    await useCases.registerUser.execute(input);
    const { token, expiresAt } = await useCases.logIn.execute(input.email, input.password);
    await setSessionCookie(token, expiresAt);
  });

  if (result.status === "success") redirect(HOME);
  return result;
}

export async function logOutAction() {
  await endSession();
  redirect("/");
}
