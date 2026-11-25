import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/forms/auth-card";
import { ActionForm } from "@/components/forms/action-form";
import { PasswordField, TextField } from "@/components/forms/fields";
import { PageTransition } from "@/components/motion/transitions";
import { USER_RULES } from "@/domain/user/user";
import { registerAction } from "../actions";

export const metadata: Metadata = { title: "Créer un compte" };

export default function RegisterPage() {
  return (
    <PageTransition>
      <AuthCard
        title="Créer un compte"
        footer={
          <>
            Déjà inscrit ?{" "}
            <Link href="/login" className="font-medium text-signal-ink underline">
              Se connecter
            </Link>
          </>
        }
      >
        <ActionForm action={registerAction} submitLabel="Créer mon compte">
          <TextField
            name="name"
            label="Nom complet"
            autoComplete="name"
            required
            minLength={USER_RULES.name.min}
            maxLength={USER_RULES.name.max}
          />
          <TextField name="email" label="Email" type="email" autoComplete="email" required />
          <PasswordField
            name="password"
            label="Mot de passe"
            autoComplete="new-password"
            hint={`${USER_RULES.password.min} caractères minimum.`}
            required
            minLength={USER_RULES.password.min}
            maxLength={USER_RULES.password.max}
          />
        </ActionForm>
      </AuthCard>
    </PageTransition>
  );
}
