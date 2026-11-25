import { AlarmClock, CheckCircle2, MapPin, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { PageTransition, SuspenseReveal } from "@/components/motion/transitions";
import { CommentThread } from "@/components/reports/comment-thread";
import { HistoryTimeline } from "@/components/reports/history-timeline";
import { ManagePanel } from "@/components/reports/manage-panel";
import { CategoryBadge } from "@/components/reports/report-badges";
import { StatusLine } from "@/components/reports/status-line";
import { SupportButton } from "@/components/reports/support-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCases } from "@/container";
import { ESCALATION_HOURS } from "@/domain/report/escalation";
import { formatDate, formatDuration, formatNumber, IMPACT_FACTOR_LABELS, PLACE_LABELS, STATUS_LABELS } from "@/lib/labels";
import { uuidSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Signalement" };

async function ReportContent({ params }: Pick<PageProps<"/reports/[id]">, "params">) {
  const viewer = await requireUser();
  const id = uuidSchema.safeParse((await params).id);
  const result = id.success ? await useCases.getReport.execute(id.data, viewer) : null;
  if (!result) notFound();

  const { report, impact, overdueSince, nextStatus, managers, permissions } = result;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-8">
        <article className="reveal ticket hard-shadow">
          <header className="ticket-tear flex items-center justify-between px-6 font-mono text-xs">
            <span className="font-medium">{formatNumber(report.number)}</span>
            <time dateTime={report.createdAt.toISOString()}>{formatDate(report.createdAt)}</time>
          </header>
          <div className="space-y-5 p-6">
            <ViewTransition name={`report-title-${report.id}`} share="auto" default="none">
              <h1 className="text-3xl leading-tight font-extrabold sm:text-4xl">{report.title}</h1>
            </ViewTransition>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <CategoryBadge category={report.category} />
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden />
                {PLACE_LABELS[report.place]}
              </span>
              <span className="inline-flex items-center gap-1">
                <UserRound className="size-4" aria-hidden />
                {report.authorName}
              </span>
            </div>
            <StatusLine status={report.status} />
            {overdueSince && report.status !== "RESOLVED" && (
              <p className="flex items-start gap-2 rounded-md border-2 border-foreground bg-status-new/15 p-3 text-sm">
                <AlarmClock className="mt-0.5 size-4 shrink-0 text-status-new" aria-hidden />
                <span>
                  <strong>En retard depuis le {formatDate(overdueSince)}.</strong> Un signalement ne devrait pas rester plus de{" "}
                  {formatDuration(ESCALATION_HOURS[report.status])} au statut « {STATUS_LABELS[report.status]} ». Les administrateurs
                  et le responsable attribué en sont avertis.
                </span>
              </p>
            )}
            <p className="whitespace-pre-line">{report.description}</p>
            {report.photoId && (
              <div className="relative aspect-video overflow-hidden rounded-md border-2 border-foreground bg-secondary">
                <Image
                  src={`/photos/${report.photoId}`}
                  alt={`Photo du problème : ${report.title}`}
                  fill
                  sizes="(min-width: 1024px) 700px, 100vw"
                  className="object-contain"
                />
              </div>
            )}
            {report.resolutionNote && (
              <div className="rounded-md border-2 border-foreground bg-status-resolved/15 p-4">
                <h2 className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="size-5" aria-hidden />
                  Intervention réalisée
                </h2>
                <p className="mt-1 text-sm">{report.resolutionNote}</p>
              </div>
            )}
            <SupportButton
              reportId={report.id}
              count={report.supportCount}
              canSupport={permissions.canSupport}
              alreadySupported={report.supportedByViewer}
            />
          </div>
        </article>

        <CommentThread reportId={report.id} comments={report.comments} />
      </div>

      <aside className="space-y-6">
        <ManagePanel reportId={report.id} viewer={viewer} next={nextStatus} managers={managers} permissions={permissions} />

        <section aria-labelledby="impact-title" className="reveal lift [animation-delay:120ms] rounded-lg border-2 border-foreground bg-card p-5">
          <h2 id="impact-title" className="flex items-baseline justify-between text-xl font-bold">
            Impact <span className="font-heading text-3xl font-extrabold">{impact.score}</span>
          </h2>
          {impact.factors.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">Problème résolu : plus de priorité à calculer.</p>
          ) : (
            <dl className="mt-3 space-y-1 text-sm">
              {impact.factors.map(({ factor, points }) => (
                <div key={factor} className="flex justify-between gap-3">
                  <dt>{IMPACT_FACTOR_LABELS[factor]}</dt>
                  <dd className="font-mono">+{points}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section aria-labelledby="assignee-title" className="reveal lift [animation-delay:200ms] rounded-lg border-2 border-foreground bg-card p-5">
          <h2 id="assignee-title" className="text-xl font-bold">
            Responsable
          </h2>
          <p className="mt-1 text-sm">{report.assigneeName ?? "Pas encore attribué"}</p>
        </section>

        <section aria-labelledby="history-title">
          <h2 id="history-title" className="mb-3 text-xl font-bold">
            Historique
          </h2>
          <HistoryTimeline history={report.history} />
        </section>
      </aside>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]" role="status" aria-label="Chargement du signalement">
      <Skeleton className="h-96" />
      <Skeleton className="h-64" />
    </div>
  );
}

export default function ReportPage({ params }: PageProps<"/reports/[id]">) {
  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <SuspenseReveal fallback={<DetailSkeleton />}>
          <ReportContent params={params} />
        </SuspenseReveal>
      </div>
    </PageTransition>
  );
}
