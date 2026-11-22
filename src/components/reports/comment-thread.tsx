import type { CommentView } from "@/application/read-models";
import { addCommentAction } from "@/app/reports/actions";
import { ActionForm } from "@/components/forms/action-form";
import { TextAreaField } from "@/components/forms/fields";
import { REPORT_RULES } from "@/domain/report/report";
import { formatDate } from "@/lib/labels";

export function CommentThread({ reportId, comments }: { reportId: string; comments: CommentView[] }) {
  return (
    <section aria-labelledby="comments-title" className="reveal [animation-delay:250ms]">
      <h2 id="comments-title" className="text-2xl font-bold">
        Commentaires
      </h2>

      {comments.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Aucun commentaire pour le moment.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {comments.map((comment) => (
            <li key={comment.id} className="rounded-lg border-2 border-foreground bg-card p-4">
              <p className="text-sm whitespace-pre-line">{comment.body}</p>
              <p className="mt-2 font-mono text-xs text-muted-foreground">
                {comment.authorName} · {formatDate(comment.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <ActionForm action={addCommentAction} submitLabel="Commenter" submitVariant="outline" resetOnSuccess className="mt-4">
        <input type="hidden" name="reportId" value={reportId} />
        <TextAreaField
          name="body"
          label="Ajouter une précision"
          rows={3}
          required
          minLength={REPORT_RULES.comment.min}
          maxLength={REPORT_RULES.comment.max}
        />
      </ActionForm>
    </section>
  );
}
