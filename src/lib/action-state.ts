import { z } from "zod";
import { DomainError } from "@/domain/errors";

export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export const idleState: ActionState = { status: "idle" };

/** Parses a form, then runs the use case and turns broken rules into a displayable state. */
export async function runAction<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
  run: (data: z.output<Schema>) => Promise<string | void>,
): Promise<ActionState> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Vérifiez les champs signalés.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors as ActionState["fieldErrors"],
    };
  }

  try {
    return { status: "success", message: (await run(parsed.data)) ?? undefined };
  } catch (error) {
    // Anything else, redirects included, is not ours to handle here.
    if (error instanceof DomainError) return { status: "error", message: error.message };
    throw error;
  }
}
