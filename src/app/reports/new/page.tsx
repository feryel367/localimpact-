import type { Metadata } from "next";
import { PageHeading } from "@/components/layout/page-heading";
import { ReportForm } from "@/components/reports/report-form";

export const metadata: Metadata = { title: "Nouveau signalement" };

export default function NewReportPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <PageHeading eyebrow="Nouveau ticket" title="Signaler un problème" />
      <div className="ticket hard-shadow p-6 before:hidden after:hidden">
        <ReportForm />
      </div>
    </div>
  );
}
