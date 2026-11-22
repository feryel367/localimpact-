import type { Metadata } from "next";
import { ActionForm } from "@/components/forms/action-form";
import { SelectField } from "@/components/forms/fields";
import { PageHeading } from "@/components/layout/page-heading";
import { PageTransition, staggerStyle, SuspenseReveal } from "@/components/motion/transitions";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCases } from "@/container";
import { ROLE_LABELS, toOptions } from "@/lib/labels";
import { requireRole } from "@/lib/session";
import { changeRoleAction } from "./actions";

export const metadata: Metadata = { title: "Utilisateurs" };

async function UsersTable() {
  const admin = await requireRole("ADMIN");
  const users = await useCases.listUsers.execute(admin);

  return (
    <div className="rounded-lg border-2 border-foreground bg-card p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rôle</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user, index) => (
            <TableRow key={user.id} className="reveal" style={staggerStyle(index)}>
              <TableCell className="font-medium">{user.name}</TableCell>
              <TableCell className="font-mono text-xs">{user.email}</TableCell>
              <TableCell>
                {user.id === admin.id ? (
                  ROLE_LABELS[user.role]
                ) : (
                  <ActionForm
                    action={changeRoleAction}
                    submitLabel="Enregistrer"
                    submitVariant="outline"
                    className="flex items-end gap-2 space-y-0"
                  >
                    <input type="hidden" name="userId" value={user.id} />
                    <SelectField name="role" label={`Rôle de ${user.name}`} options={toOptions(ROLE_LABELS)} defaultValue={user.role} />
                  </ActionForm>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function UsersPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <PageHeading eyebrow="Administration" title="Utilisateurs" />
        <SuspenseReveal fallback={<Skeleton className="h-96" role="status" aria-label="Chargement des utilisateurs" />}>
          <UsersTable />
        </SuspenseReveal>
      </div>
    </PageTransition>
  );
}
