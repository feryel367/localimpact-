"use client";

import { useSignIn } from "@clerk/nextjs";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function GoogleButton() {
  const { signIn } = useSignIn();
  const [status, setStatus] = useState<"idle" | "pending" | "failed">("idle");

  async function continueWithGoogle() {
    setStatus("pending");
    const { error } = await signIn.sso({
      strategy: "oauth_google",
      redirectCallbackUrl: "/sso-callback",
      redirectUrl: "/auth/google",
    });
    if (error) setStatus("failed");
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={status === "pending"}
        onClick={continueWithGoogle}
      >
        {status === "pending" && <LoaderCircle className="animate-spin" aria-hidden />}
        Continuer avec Google
      </Button>
      {status === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          La connexion avec Google a échoué. Réessayez.
        </p>
      )}
    </div>
  );
}
