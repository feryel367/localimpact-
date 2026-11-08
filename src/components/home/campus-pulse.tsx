import { getCampusPulse } from "@/lib/campus-pulse";
import { formatNumber, PLACE_LABELS } from "@/lib/labels";
import { CampusPlan } from "./campus-plan";

export async function CampusPulse() {
  const { openByPlace, openCount, resolvedCount } = await getCampusPulse();

  return (
    <div className="reveal ticket hard-shadow overflow-hidden p-2 before:hidden after:hidden">
      <CampusPlan openByPlace={openByPlace} />
      <dl className="grid grid-cols-2 gap-2 p-3 font-mono text-xs">
        <div>
          <dt className="text-muted-foreground">Ouverts maintenant</dt>
          <dd className="font-heading text-3xl font-extrabold">{openCount}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Résolus</dt>
          <dd className="font-heading text-3xl font-extrabold">{resolvedCount}</dd>
        </div>
      </dl>
    </div>
  );
}

export async function CampusTicker() {
  const { latest } = await getCampusPulse();
  if (latest.length === 0) return null;

  // Printed twice so that the loop restarts without a visible jump.
  const items = [...latest, ...latest];

  return (
    <div className="marquee-host overflow-hidden border-y-2 border-foreground bg-foreground py-2 text-background">
      <p className="sr-only">Derniers signalements ouverts</p>
      <ul className="marquee flex w-max gap-10 font-mono text-sm">
        {items.map((report, index) => (
          <li key={`${report.number}-${index}`} aria-hidden={index >= latest.length} className="whitespace-nowrap">
            <span className="text-volt">{formatNumber(report.number)}</span> {report.title} ·{" "}
            {PLACE_LABELS[report.place]}
          </li>
        ))}
      </ul>
    </div>
  );
}
