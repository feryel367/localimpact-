"use client";

import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-md px-4 py-24 text-center">
      <TriangleAlert className="mx-auto size-10 text-signal-ink" aria-hidden />
      <h1 className="mt-4 text-3xl font-extrabold">Quelque chose a cassé.</h1>
      <p className="mt-2 text-muted-foreground">Une erreur inattendue est survenue. Réessayez dans un instant.</p>
      <Button className="mt-6" onClick={reset}>
        Réessayer
      </Button>
    </div>
  );
}
