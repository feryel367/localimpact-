import { AlarmClock, CircleCheck, CircleDot, Tickets, Timer, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BarPanel } from "@/components/dashboard/bar-panel";
import { PageHeading } from "@/components/layout/page-heading";
import { CountUp } from "@/components/motion/count-up";
import { PageTransition, staggerStyle, SuspenseReveal } from "@/components/motion/transitions";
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

type StatTileProps = {
  label: string;
  icon: LucideIcon;
  index: number;
  children: ReactNode;
  /** Share of all reports, drawn as a gauge under the number. */
  share?: { percent: number; className: string };
};

function StatTile({ label, icon: Icon, index, children, share }: StatTileProps) {
  return (
    <div className="reveal lift rounded-lg border-2 border-foreground bg-card p-5" style={staggerStyle(index)}>
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-muted-foreground uppercase">{label}</p>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </div>
      <p className="mt-1 font-heading text-4xl font-extrabold">{children}</p>
      {share && (
        <>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
            <span
              className={`line-progress block h-full rounded-full ${share.className}`}
              style={{ width: `${share.percent}%`, ...staggerStyle(index, 300) }}
            />
          </div>
          <p className="mt-1 font-mono text-xs text-muted-foreground">{share.percent} % du total</p>
        </>
      )}
    </div>
  );
}

const percentOf = (part: number, total: number) => (total === 0 ? 0 : Math.round((part / total) * 100));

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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatTile label="Signalements" icon={Tickets} index={0}>
          <CountUp value={statistics.total} />
        </StatTile>
        <StatTile
          label="Ouverts"
          icon={CircleDot}
          index={1}
          share={{ percent: percentOf(open, statistics.total), className: "bg-status-new" }}
        >
          <CountUp value={open} />
        </StatTile>
        <StatTile
          label="Résolus"
          icon={CircleCheck}
          index={2}
          share={{ percent: percentOf(statistics.byStatus.RESOLVED, statistics.total), className: "bg-status-resolved" }}
        >
          <CountUp value={statistics.byStatus.RESOLVED} />
        </StatTile>
        <StatTile label="Délai moyen" icon={Timer} index={3}>
          {formatDuration(statistics.averageResolutionHours)}
        </StatTile>
        <StatTile
          label="En retard"
          icon={AlarmClock}
          index={4}
          share={{ percent: percentOf(statistics.overdue, open), className: "bg-status-new" }}
        >
          <CountUp value={statistics.overdue} />
        </StatTile>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <BarPanel title="Par statut" seriesLabel="Signalements" data={byStatus} delayMs={250} />
        <BarPanel title="Par catégorie" seriesLabel="Signalements" data={byCategory} delayMs={350} />
        <BarPanel title="Délai de résolution" seriesLabel="Heures en moyenne" data={delayByCategory} delayMs={450} />
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Chargement des statistiques">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-32" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-72" />
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <PageHeading eyebrow="Pilotage" title="Tableau de bord" />
        <SuspenseReveal fallback={<DashboardSkeleton />}>
          <Statistics />
        </SuspenseReveal>
      </div>
    </PageTransition>
  );
}
