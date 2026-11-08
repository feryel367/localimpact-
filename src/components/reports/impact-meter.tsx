import { cn } from "@/lib/utils";

const TICKS = Array.from({ length: 10 }, (_, index) => index);

export function ImpactMeter({ score }: { score: number }) {
  const filled = Math.ceil(score / 10);

  return (
    <div role="img" aria-label={`Impact ${score} sur 100`} className="flex items-center gap-2">
      <span className="flex items-end gap-0.5" aria-hidden>
        {TICKS.map((tick) => (
          <span
            key={tick}
            className={cn("w-1 rounded-full", tick < filled ? "bg-signal" : "bg-muted")}
            style={{ height: `${6 + tick * 1.2}px` }}
          />
        ))}
      </span>
      <span className="font-mono text-xs font-medium">{score}</span>
    </div>
  );
}
