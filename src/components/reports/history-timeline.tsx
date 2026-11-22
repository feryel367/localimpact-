import type { HistoryEntry } from "@/application/read-models";
import { staggerStyle } from "@/components/motion/transitions";
import { formatDate, STATUS_LABELS } from "@/lib/labels";

function describe(entry: HistoryEntry) {
  if (entry.type === "CREATED") return "a créé le signalement";
  if (entry.type === "ASSIGNED") return `a attribué le signalement à ${entry.assigneeName}`;
  return `a changé le statut en « ${entry.toStatus && STATUS_LABELS[entry.toStatus]} »`;
}

export function HistoryTimeline({ history }: { history: HistoryEntry[] }) {
  return (
    <ol className="space-y-4 border-l-2 border-foreground pl-5">
      {history.map((entry, index) => (
        <li key={entry.id} className="reveal relative text-sm" style={staggerStyle(index, 300)}>
          <span className="absolute top-1 -left-[27px] size-3 rounded-full border-2 border-foreground bg-card" aria-hidden />
          <p>
            <strong>{entry.actorName}</strong> {describe(entry)}
          </p>
          {entry.note && <p className="mt-1 rounded-md bg-secondary px-2 py-1">{entry.note}</p>}
          <time dateTime={entry.createdAt.toISOString()} className="font-mono text-xs text-muted-foreground">
            {formatDate(entry.createdAt)}
          </time>
        </li>
      ))}
    </ol>
  );
}
