"use server";

import { revalidatePath } from "next/cache";
import { useCases } from "@/container";
import { runAction, type ActionState } from "@/lib/action-state";
import { roleSchema } from "@/lib/schemas";
import { requireRole } from "@/lib/session";

export async function changeRoleAction(_state: ActionState, data: FormData) {
  const admin = await requireRole("ADMIN");
  return runAction(roleSchema, Object.fromEntries(data), async (input) => {
    await useCases.changeUserRole.execute(input, admin);
    revalidatePath("/admin/users");
  });
}
