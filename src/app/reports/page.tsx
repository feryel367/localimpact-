import { Inbox, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/layout/page-heading";
import { PageTransition, SuspenseReveal } from "@/components/motion/transitions";
import { ReportCard } from "@/components/reports/report-card";
import { ReportFilters } from "@/components/reports/report-filters";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCases } from "@/container";
import { reportSearchSchema } from "@/lib/schemas";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Signalements" };

function ListSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Chargement des signalements">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-56" />
      ))}
    </div>
  );
}

function pageHref(params: Record<string, string | number | undefined>, page: number) {
  const entries = Object.entries({ ...params, page }).flatMap(([key, value]) =>
    value === undefined ? [] : [[key, String(value)]],
  );
  return `/reports?${new URLSearchParams(entries)}`;
}

async function Results({ searchParams }: Pick<PageProps<"/reports">, "searchParams">) {
  const user = await requireUser();
  const { q, category, place, status, sort, page } = reportSearchSchema.parse(await searchParams);
  const result = await useCases.searchReports.execute({
    filters: { query: q, category, place, status },
    sort,
    page,
    viewerId: user.id,
  });
  const params = { q, category, place, status, sort };

  return (
    <>
      <ReportFilters values={params} />
      <p className="mb-4 font-mono text-sm" aria-live="polite">
        {result.total} signalement{result.total > 1 ? "s" : ""}
      </p>

      {result.items.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-foreground p-12 text-center">
          <Inbox className="mx-auto size-10" aria-hidden />
          <h2 className="mt-3 text-2xl font-bold">Rien ne correspond.</h2>
          <p className="mt-1 text-muted-foreground">Élargissez la recherche ou signalez ce problème.</p>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((report, index) => (
            <ReportCard key={report.id} report={report} index={index} />
          ))}
        </ul>
      )}

      {result.pageCount > 1 && (
        <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3 font-mono text-sm">
          {result.page > 1 && (
            <Button variant="outline" nativeButton={false} render={<Link href={pageHref(params, result.page - 1)} />}>
              Précédent
            </Button>
          )}
          <span>
            {result.page} / {result.pageCount}
          </span>
          {result.page < result.pageCount && (
            <Button variant="outline" nativeButton={false} render={<Link href={pageHref(params, result.page + 1)} />}>
              Suivant
            </Button>
          )}
        </nav>
      )}
    </>
  );
}

export default function ReportsPage({ searchParams }: PageProps<"/reports">) {
  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 py-10">
        <PageHeading eyebrow="Registre du campus" title="Signalements">
          <Button size="lg" nativeButton={false} render={<Link href="/reports/new" />}>
            <Plus aria-hidden />
            Signaler un problème
          </Button>
        </PageHeading>
        <SuspenseReveal fallback={<ListSkeleton />}>
          <Results searchParams={searchParams} />
        </SuspenseReveal>
      </div>
    </PageTransition>
  );
}
