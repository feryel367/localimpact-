import type { Metadata } from "next";
import { Suspense } from "react";
import { BarPanel } from "@/components/dashboard/bar-panel";
import { PageHeading } from "@/components/layout/page-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useCases } from "@/container";
import { REPORT_STATUSES, type ReportStatus } from "@/domain/report/catalog";
import { CATEGORY_LABELS, formatDuration, STATUS_LABELS } from "@/lib/labels";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Tableau de bord" };

const STATUS_COLORS: Record<ReportStatus, string> = {
  NEW: "var(--status-new)",
  ACKNOWLEDGED: "var(--status-acknowledged)",
  IN_PROGRESS: "var(--status-in-progress)",
  RESOLVED: "var(--status-resolved)",
};

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="reveal rounded-lg border-2 border-foreground bg-card p-5">
      <p className="font-mono text-xs text-muted-foreground uppercase">{label}</p>
      <p className="mt-1 font-heading text-4xl font-extrabold">{value}</p>
    </div>
  );
}

async function Statistics() {
  const statistics = await useCases.getStatistics.execute(await requireRole("MANAGER", "ADMIN"));
  const open = statistics.total - statistics.byStatus.RESOLVED;

  const byStatus = REPORT_STATUSES.map((status) => ({
    label: STATUS_LABELS[status],
    value: statistics.byStatus[status],
    display: String(statistics.byStatus[status]),
    color: STATUS_COLORS[status],
  }));
  const byCategory = statistics.byCategory.map(({ category, count }) => ({
    label: CATEGORY_LABELS[category],
    value: count,
    display: String(count),
    color: "var(--foreground)",
  }));
  const delayByCategory = statistics.byCategory.map(({ category, averageResolutionHours }) => ({
    label: CATEGORY_LABELS[category],
    value: averageResolutionHours ?? 0,
    display: formatDuration(averageResolutionHours),
    color: "var(--signal)",
  }));

  if (statistics.total === 0) {
    return <p className="text-muted-foreground">Aucun signalement enregistré pour le moment.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Signalements" value={statistics.total} />
        <StatTile label="Ouverts" value={open} />
        <StatTile label="Résolus" value={statistics.byStatus.RESOLVED} />
        <StatTile label="Délai moyen" value={formatDuration(statistics.averageResolutionHours)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <BarPanel title="Par statut" seriesLabel="Signalements" data={byStatus} />
        <BarPanel title="Par catégorie" seriesLabel="Signalements" data={byCategory} />
        <BarPanel title="Délai de résolution" seriesLabel="Heures en moyenne" data={delayByCategory} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeading eyebrow="Pilotage" title="Tableau de bord" />
      <Suspense fallback={<Skeleton className="h-96" role="status" aria-label="Chargement des statistiques" />}>
        <Statistics />
      </Suspense>
    </div>
  );
}
