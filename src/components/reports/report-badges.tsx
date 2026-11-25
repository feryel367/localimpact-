import {
  Accessibility,
  AlarmClock,
  CircleEllipsis,
  Laptop,
  Lightbulb,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Category, ReportStatus } from "@/domain/report/catalog";
import { CATEGORY_LABELS, formatDate, STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  ACCESSIBILITY: Accessibility,
  LIGHTING: Lightbulb,
  EQUIPMENT: Wrench,
  IT: Laptop,
  CLEANLINESS: Sparkles,
  OTHER: CircleEllipsis,
};

export const STATUS_DOT: Record<ReportStatus, string> = {
  NEW: "bg-status-new",
  ACKNOWLEDGED: "bg-status-acknowledged",
  IN_PROGRESS: "bg-status-in-progress",
  RESOLVED: "bg-status-resolved",
};

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <Badge variant="outline" className="gap-1.5 border-foreground bg-card font-mono">
      <span className={cn("size-2 rounded-full", STATUS_DOT[status])} aria-hidden />
      {STATUS_LABELS[status]}
    </Badge>
  );
}

export function CategoryBadge({ category }: { category: Category }) {
  const Icon = CATEGORY_ICONS[category];
  return (
    <Badge variant="secondary" className="gap-1 font-medium">
      <Icon aria-hidden />
      {CATEGORY_LABELS[category]}
    </Badge>
  );
}

/** Shown once a report has stayed past its deadline in the current status. */
export function OverdueBadge({ since }: { since: Date }) {
  return (
    <Badge className="gap-1 border-2 border-foreground bg-status-new font-mono text-white" title={`En retard depuis le ${formatDate(since)}`}>
      <AlarmClock aria-hidden />
      En retard
    </Badge>
  );
}
