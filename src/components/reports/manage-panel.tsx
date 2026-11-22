import { advanceReportAction, assignReportAction } from "@/app/reports/actions";
import { ActionForm } from "@/components/forms/action-form";
import { SelectField, TextAreaField } from "@/components/forms/fields";
import type { ReportStatus } from "@/domain/report/catalog";
import { REPORT_RULES } from "@/domain/report/report";
import type { Actor, User } from "@/domain/user/user";
import { STATUS_LABELS } from "@/lib/labels";

type ManagePanelProps = {
  reportId: string;
  viewer: Actor;
  next: ReportStatus | null;
  managers: User[];
  permissions: { canAssign: boolean; canClaim: boolean; canAdvance: boolean };
};

export function ManagePanel({ reportId, viewer, next, managers, permissions }: ManagePanelProps) {
  const { canAssign, canClaim, canAdvance } = permissions;
  if (!canAssign && !canClaim && !canAdvance) return null;

  const hiddenReportId = <input type="hidden" name="reportId" value={reportId} />;
  const isResolving = next === "RESOLVED";

  return (
    <section aria-labelledby="manage-title" className="reveal [animation-delay:60ms] rounded-lg border-2 border-foreground bg-volt/50 p-5">
      <h2 id="manage-title" className="text-xl font-bold">
        Gestion du signalement
      </h2>
      <div className="mt-4 space-y-5">
        {canAssign && (
          <ActionForm action={assignReportAction} submitLabel="Attribuer" submitVariant="outline">
            {hiddenReportId}
            <SelectField
              name="assigneeId"
              label="Responsable"
              placeholder="Choisir…"
              options={managers.map(({ id, name }) => ({ value: id, label: name }))}
              required
              defaultValue=""
            />
          </ActionForm>
        )}

        {canClaim && (
          <ActionForm action={assignReportAction} submitLabel="Me l’attribuer" submitVariant="outline">
            {hiddenReportId}
            <input type="hidden" name="assigneeId" value={viewer.id} />
          </ActionForm>
        )}

        {canAdvance && next && (
          <ActionForm action={advanceReportAction} submitLabel={`Passer à « ${STATUS_LABELS[next]} »`}>
            {hiddenReportId}
            <input type="hidden" name="status" value={next} />
            <TextAreaField
              name="note"
              label={isResolving ? "Description de l’intervention" : "Note (facultative)"}
              rows={3}
              required={isResolving}
              minLength={isResolving ? REPORT_RULES.resolutionNote.min : undefined}
              maxLength={REPORT_RULES.resolutionNote.max}
            />
          </ActionForm>
        )}
      </div>
    </section>
  );
}
