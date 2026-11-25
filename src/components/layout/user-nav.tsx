import { ChartColumn, LogOut, Tickets, Users } from "lucide-react";
import Link from "next/link";
import { logOutAction } from "@/app/(auth)/actions";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Button } from "@/components/ui/button";
import { useCases } from "@/container";
import { isStaff } from "@/domain/user/user";
import { ROLE_LABELS } from "@/lib/labels";
import { toInbox } from "@/lib/notification-text";
import { getCurrentUser } from "@/lib/session";
import { NavLink } from "./nav-link";

export async function UserNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
          Connexion
        </Button>
        <Button nativeButton={false} render={<Link href="/register" />}>
          Créer un compte
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1 sm:gap-2">
      <nav aria-label="Navigation principale" className="flex flex-wrap items-center gap-1">
        <NavLink href="/reports">
          <Tickets className="size-4" aria-hidden />
          Signalements
        </NavLink>
        {isStaff(user.role) && (
          <NavLink href="/dashboard">
            <ChartColumn className="size-4" aria-hidden />
            Tableau de bord
          </NavLink>
        )}
        {user.role === "ADMIN" && (
          <NavLink href="/admin/users">
            <Users className="size-4" aria-hidden />
            Utilisateurs
          </NavLink>
        )}
      </nav>
      <NotificationBell initial={toInbox(await useCases.getNotifications.execute(user))} />
      <span className="hidden font-mono text-xs text-muted-foreground lg:inline">
        {user.name} · {ROLE_LABELS[user.role]}
      </span>
      <form action={logOutAction}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Se déconnecter">
          <LogOut aria-hidden />
        </Button>
      </form>
    </div>
  );
}
