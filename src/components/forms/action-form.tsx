"use client";

import { LoaderCircle } from "lucide-react";
import {
  createContext,
  startTransition,
  use,
  useActionState,
  useEffect,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { idleState, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils";

const FormStateContext = createContext<ActionState>(idleState);

export const useFormErrors = (name: string) => use(FormStateContext).fieldErrors?.[name];

type ActionFormProps = {
  action: (state: ActionState, data: FormData) => Promise<ActionState>;
  submitLabel: string;
  submitVariant?: "default" | "outline";
  resetOnSuccess?: boolean;
  className?: string;
  children?: ReactNode;
};

export function ActionForm({
  action,
  submitLabel,
  submitVariant = "default",
  resetOnSuccess = false,
  className,
  children,
}: ActionFormProps) {
  const [state, formAction, isPending] = useActionState(action, idleState);
  const formRef = useRef<HTMLFormElement>(null);

  // Submitted by hand because React empties the fields after a plain form
  // action, and people must keep what they typed when validation fails.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  useEffect(() => {
    if (state.status === "success" && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <FormStateContext value={state}>
      <form
        ref={formRef}
        action={formAction}
        onSubmit={handleSubmit}
        className={cn("space-y-4", className)}
      >
        {children}

        {state.status === "error" && state.message && (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" variant={submitVariant} disabled={isPending}>
          {isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {submitLabel}
        </Button>
      </form>
    </FormStateContext>
  );
}
