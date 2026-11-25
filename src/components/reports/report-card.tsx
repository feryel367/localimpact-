import { HandHeart, MapPin } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import type { RankedReport } from "@/application/read-models";
import { staggerStyle } from "@/components/motion/transitions";
import { formatNumber, PLACE_LABELS } from "@/lib/labels";
import { ImpactMeter } from "./impact-meter";
import { CategoryBadge, OverdueBadge, StatusBadge } from "./report-badges";

export function ReportCard({ report, index }: { report: RankedReport; index: number }) {
  return (
    <li className="reveal" style={staggerStyle(index)}>
      <Link href={`/reports/${report.id}`} className="block h-full rounded-lg">
        <article className="ticket flex h-full flex-col">
          <header className="ticket-tear flex items-center justify-between px-5 font-mono text-xs">
            <span className="font-medium">{formatNumber(report.number)}</span>
            <StatusBadge status={report.status} />
          </header>
          <div className="flex flex-1 flex-col gap-3 p-5">
            <ViewTransition name={`report-title-${report.id}`} share="auto" default="none">
              <h2 className="text-xl leading-tight font-bold">{report.title}</h2>
            </ViewTransition>
            <p className="line-clamp-2 text-sm text-muted-foreground">{report.description}</p>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {report.overdueSince && <OverdueBadge since={report.overdueSince} />}
              <CategoryBadge category={report.category} />
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <MapPin className="size-3.5" aria-hidden />
                {PLACE_LABELS[report.place]}
              </span>
            </div>
            <footer className="mt-auto flex items-center justify-between pt-2">
              <ImpactMeter score={report.impact.score} />
              <span className="inline-flex items-center gap-1 font-mono text-xs">
                <HandHeart className="size-4" aria-hidden />
                {report.supportCount}
                <span className="sr-only">soutiens</span>
              </span>
            </footer>
          </div>
        </article>
      </Link>
    </li>
  );
}
