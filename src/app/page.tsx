import { ArrowRight, Copy, Gauge, HandHeart, Radio, Route } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CampusPulse, CampusTicker } from "@/components/home/campus-pulse";
import { PageTransition } from "@/components/motion/transitions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { REPORT_STATUSES } from "@/domain/report/catalog";
import { STATUS_LABELS } from "@/lib/labels";

const STEPS = [
  { icon: Radio, title: "Signalez", text: "Un titre, un lieu, une photo si besoin : le problème reçoit son ticket." },
  { icon: HandHeart, title: "Soutenez", text: "Vous n’êtes pas seul·e ? Un soutien remplace un doublon et fait monter la priorité." },
  { icon: Route, title: "Suivez", text: "Chaque étape est datée et signée, jusqu’à la description de l’intervention." },
];

const FEATURES = [
  {
    icon: Gauge,
    title: "Une priorité qui s’explique",
    text: "Le score d’impact additionne les soutiens, la gravité et l’ancienneté. Chacun voit pourquoi un problème passe avant un autre.",
  },
  {
    icon: Copy,
    title: "Les doublons repérés à la saisie",
    text: "Pendant que vous écrivez, LocalImpact cherche les signalements proches et vous propose de les soutenir.",
  },
];

export default function HomePage() {
  return (
    <PageTransition>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-10 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="reveal">
          <p className="font-mono text-xs font-medium tracking-widest text-signal-ink uppercase">
            Campus · signalement citoyen
          </p>
          <h1 className="mt-3 text-6xl leading-[0.95] font-extrabold sm:text-7xl">
            Ce qui cloche,
            <br />
            ça se répare.
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            Lampe grillée, rampe abîmée, wifi fantôme : signalez-le une fois, et suivez-le jusqu’à sa résolution.
          </p>
          <div className="mt-5 flex items-center gap-3 font-mono text-sm" aria-hidden>
            <span className="text-muted-foreground">Statut :</span>
            <span className="status-cycle grid rounded-md border-2 border-foreground bg-volt px-3 py-1 font-medium">
              {REPORT_STATUSES.map((status) => (
                <span key={status}>{STATUS_LABELS[status]}</span>
              ))}
            </span>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" nativeButton={false} render={<Link href="/reports/new" />}>
              Signaler un problème
              <ArrowRight aria-hidden />
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/reports" />}>
              Voir les signalements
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

      <section aria-labelledby="steps-title" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="steps-title" className="reveal-on-scroll text-4xl font-extrabold">
          Trois gestes, un suivi complet.
        </h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="reveal-on-scroll ticket p-5 before:hidden after:hidden">
              <div className="flex items-center justify-between">
                <Icon className="size-7" aria-hidden />
                <span className="font-mono text-xs">0{index + 1}</span>
              </div>
              <h3 className="mt-3 text-2xl font-bold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="features-title" className="border-t-2 border-foreground bg-foreground py-14 text-background">
        <div className="mx-auto max-w-6xl px-4">
          <h2 id="features-title" className="reveal-on-scroll text-4xl font-extrabold">
            Pensé pour faire avancer les choses.
          </h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <article key={title} className="reveal-on-scroll">
                <Icon className="size-8 text-volt" aria-hidden />
                <h3 className="mt-3 text-2xl font-bold">{title}</h3>
                <p className="mt-1 opacity-80">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
