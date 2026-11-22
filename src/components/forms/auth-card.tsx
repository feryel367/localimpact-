import type { ReactNode } from "react";
import { PageTransition } from "@/components/motion/transitions";
import { isGoogleAuthEnabled } from "@/lib/google-auth";
import { GoogleButton } from "./google-button";

type AuthCardProps = {
  title: string;
  footer: ReactNode;
  children: ReactNode;
};

export function AuthCard({ title, footer, children }: AuthCardProps) {
  return (
    <PageTransition>
      <div className="reveal ticket hard-shadow p-6">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <div className="mt-5 space-y-5">
          {isGoogleAuthEnabled && (
            <>
              <GoogleButton />
              <p className="text-center font-mono text-xs text-muted-foreground">ou avec votre email</p>
            </>
          )}
          {children}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">{footer}</p>
      </div>
    </PageTransition>
  );
}
