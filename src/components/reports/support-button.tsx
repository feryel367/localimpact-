"use client";

import { HandHeart } from "lucide-react";
import { startTransition, useActionState, useOptimistic } from "react";
import { supportReportAction } from "@/app/reports/actions";
import { Button } from "@/components/ui/button";
import { idleState } from "@/lib/action-state";

type SupportButtonProps = {
  reportId: string;
  count: number;
  canSupport: boolean;
  alreadySupported: boolean;
};

export function SupportButton({ reportId, count, canSupport, alreadySupported }: SupportButtonProps) {
  const [state, action] = useActionState(supportReportAction, idleState);
  const [optimistic, addOptimistic] = useOptimistic({ count, alreadySupported }, (current) => ({
    count: current.count + 1,
    alreadySupported: true,
  }));

  function support() {
    const data = new FormData();
    data.set("reportId", reportId);
    startTransition(() => {
      addOptimistic(undefined);
      action(data);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="lg" onClick={support} disabled={!canSupport || optimistic.alreadySupported}>
        <HandHeart aria-hidden />
        {optimistic.alreadySupported ? "Vous soutenez ce signalement" : "Je suis concerné·e"}
      </Button>
      <span key={optimistic.count} className="stamp font-heading text-2xl font-extrabold">
        {optimistic.count}
      </span>
      <span className="text-sm text-muted-foreground">soutien{optimistic.count > 1 ? "s" : ""}</span>
      {state.status === "error" && (
        <p role="alert" className="w-full text-sm text-destructive">
          {state.message}
        </p>
      )}
    </div>
  );
}
