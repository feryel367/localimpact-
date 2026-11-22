import type { ReactNode } from "react";
import { CountUp } from "@/components/motion/count-up";
import { getCampusPulse } from "@/lib/campus-pulse";
import { formatNumber, PLACE_LABELS } from "@/lib/labels";
import { CampusPlan } from "./campus-plan";

/** A tilted label stuck on the plan, gently floating. */
function Sticker({ className, children }: { className: string; children: ReactNode }) {
  return (
    <p
      className={`float absolute z-10 rounded-full border-2 border-foreground px-4 py-1.5 font-heading text-lg font-extrabold hard-shadow ${className}`}
    >
      {children}
    </p>
  );
}

export async function CampusPulse() {
  const { openByPlace, openCount, resolvedCount } = await getCampusPulse();

  return (
    <div className="reveal relative px-2 py-4 [animation-delay:150ms]">
      <div className="ticket hard-shadow -rotate-1 overflow-hidden p-2 transition-transform duration-500 hover:rotate-0 before:hidden after:hidden">
        <CampusPlan openByPlace={openByPlace} />
      </div>
      <Sticker className="-top-1 -left-2 -rotate-6 bg-volt">
        <CountUp value={openCount} /> en attente
      </Sticker>
      <Sticker className="-right-2 -bottom-1 rotate-3 bg-status-resolved text-white [animation-delay:1.2s]">
        <CountUp value={resolvedCount} /> réparés
      </Sticker>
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
