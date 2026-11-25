import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/forms/auth-card";
import { ActionForm } from "@/components/forms/action-form";
import { PasswordField, TextField } from "@/components/forms/fields";
import { PageTransition } from "@/components/motion/transitions";
import { logInAction } from "../actions";

export const metadata: Metadata = { title: "Connexion" };

async function NextPathField({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next } = await searchParams;
  return typeof next === "string" ? <input type="hidden" name="next" value={next} /> : null;
}

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <PageTransition>
      <AuthCard
        title="Connexion"
        footer={
          <>
            Pas encore de compte ?{" "}
            <Link href="/register" className="font-medium text-signal-ink underline">
              Créer un compte
            </Link>
          </>
        }
      >
        <ActionForm action={logInAction} submitLabel="Se connecter">
          <Suspense>
            <NextPathField searchParams={searchParams} />
          </Suspense>
          <TextField name="email" label="Email" type="email" autoComplete="email" required />
          <PasswordField name="password" label="Mot de passe" autoComplete="current-password" required />
        </ActionForm>
      </AuthCard>
    </PageTransition>
  );
}
