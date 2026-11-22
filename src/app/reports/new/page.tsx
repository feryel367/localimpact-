import type { Metadata } from "next";
import { PageHeading } from "@/components/layout/page-heading";
import { PageTransition } from "@/components/motion/transitions";
import { ReportForm } from "@/components/reports/report-form";

export const metadata: Metadata = { title: "Nouveau signalement" };

export default function NewReportPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <PageHeading eyebrow="Nouveau ticket" title="Signaler un problème" />
        <div className="reveal ticket hard-shadow p-6 [animation-delay:100ms] before:hidden after:hidden">
          <ReportForm />
        </div>
      </div>
    </PageTransition>
  );
}
