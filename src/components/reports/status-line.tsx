import { REPORT_STATUSES, type ReportStatus } from "@/domain/report/catalog";
import { STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

/** The workflow drawn as a transit line: the report travels from station to station. */
export function StatusLine({ status }: { status: ReportStatus }) {
  const current = REPORT_STATUSES.indexOf(status);
  const lastIndex = REPORT_STATUSES.length - 1;
  // Stations are centered in equal columns, so the track spans the middle 75%.
  const travelled = (current / lastIndex) * 75;

  return (
    <ol className="relative grid grid-cols-4">
      <span className="absolute top-2 left-[12.5%] h-1 w-3/4 rounded-full bg-muted" aria-hidden />
      <span
        className="line-progress absolute top-2 left-[12.5%] h-1 rounded-full bg-foreground"
        style={{ width: `${travelled}%` }}
        aria-hidden
      />
      {REPORT_STATUSES.map((step, index) => (
        <li
          key={step}
          aria-current={index === current ? "step" : undefined}
          className="relative flex flex-col items-center gap-2 text-center"
        >
          <span
            className={cn(
              "size-5 rounded-full border-2 border-foreground",
              index <= current ? "bg-foreground" : "bg-card",
              index === current && status !== "RESOLVED" && "station-current bg-signal",
              index === current && status === "RESOLVED" && "bg-status-resolved",
            )}
            aria-hidden
          />
          <span className={cn("font-mono text-[11px] leading-tight sm:text-xs", index === current && "font-medium")}>
            {STATUS_LABELS[step]}
          </span>
        </li>
      ))}
    </ol>
  );
}
