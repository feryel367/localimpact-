import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
import { notFound } from "next/navigation";
import { isGoogleAuthEnabled } from "@/lib/google-auth";

export default function SsoCallbackPage() {
  if (!isGoogleAuthEnabled) notFound();

  return (
    <>
      <p className="text-center text-muted-foreground">Connexion avec Google en cours…</p>
      <AuthenticateWithRedirectCallback
        signInForceRedirectUrl="/auth/google"
        signUpForceRedirectUrl="/auth/google"
      />
    </>
  );
}
