import { ArrowRight, Check, HandHeart, Radio, Route } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CampusPulse, CampusTicker } from "@/components/home/campus-pulse";
import { PageTransition } from "@/components/motion/transitions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { REPORT_STATUSES } from "@/domain/report/catalog";
import { STATUS_LABELS } from "@/lib/labels";

const STEPS = [
  { icon: Radio, label: "Signalez", tone: "bg-signal" },
  { icon: HandHeart, label: "Soutenez", tone: "bg-volt" },
  { icon: Route, label: "Suivez", tone: "bg-status-resolved text-white" },
];

const PERKS = ["Priorité expliquée", "Doublons repérés", "Historique signé"];

/** A hand-drawn stroke under a word, traced when the page appears. */
function Scribble() {
  return (
    <svg viewBox="0 0 220 24" preserveAspectRatio="none" className="absolute -bottom-3 left-0 h-4 w-full" aria-hidden>
      <path
        d="M4 16 C 50 6, 110 4, 160 10 S 205 18, 216 8"
        pathLength={1}
        className="draw-stroke fill-none stroke-signal"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HomePage() {
  return (
    <PageTransition>
      <section className="mx-auto grid max-w-6xl gap-14 px-4 pt-14 pb-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div className="reveal">
          <h1 className="text-6xl leading-[0.95] font-extrabold sm:text-7xl">
            Ça cloche ?
            <br />
            On{" "}
            <span className="relative inline-block">
              répare.
              <Scribble />
            </span>
          </h1>

          <span
            className="status-cycle mt-8 inline-grid -rotate-2 rounded-full border-2 border-foreground bg-volt px-4 py-1 font-mono text-sm font-medium"
            aria-hidden
          >
            {REPORT_STATUSES.map((status) => (
              <span key={status}>● {STATUS_LABELS[status]}</span>
            ))}
          </span>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/reports/new" />}>
              Signaler
              <ArrowRight aria-hidden />
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/reports" />}>
              Explorer
            </Button>
          </div>
        </div>

        <Suspense fallback={<Skeleton className="aspect-[4/3] w-full" />}>
          <CampusPulse />
        </Suspense>
      </section>

      <Suspense>
        <CampusTicker />
      </Suspense>

      <section aria-labelledby="how-title" className="mx-auto max-w-3xl px-4 py-16">
        <h2 id="how-title" className="sr-only">
          Comment ça marche
        </h2>
        <ol className="relative grid grid-cols-3 gap-4">
          <svg className="absolute top-9 left-[16%] h-1 w-[68%]" preserveAspectRatio="none" viewBox="0 0 100 2" aria-hidden>
            <line x1="0" y1="1" x2="100" y2="1" className="march stroke-foreground" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
          {STEPS.map(({ icon: Icon, label, tone }, index) => (
            <li
              key={label}
              className="reveal-on-scroll group relative flex flex-col items-center gap-3 text-center"
            >
              <span
                className={`grid size-18 place-items-center rounded-full border-2 border-foreground hard-shadow transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-6 ${tone}`}
              >
                <Icon className="size-7" aria-hidden />
              </span>
              <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
              <span className="font-heading text-2xl font-extrabold">{label}</span>
            </li>
          ))}
        </ol>

        <ul className="mt-12 flex flex-wrap justify-center gap-3">
          {PERKS.map((perk, index) => (
            <li
              key={perk}
              className={`reveal-on-scroll inline-flex items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-3 py-1 text-sm font-medium ${index % 2 ? "rotate-2" : "-rotate-2"}`}
            >
              <Check className="size-4 text-status-resolved" aria-hidden />
              {perk}
            </li>
          ))}
        </ul>
      </section>
    </PageTransition>
  );
}
