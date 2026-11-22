"use client";

import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from "recharts";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

export type BarDatum = { label: string; value: number; color: string; display: string };

type BarPanelProps = {
  title: string;
  seriesLabel: string;
  data: BarDatum[];
  /** Entrance delay, so the panels appear one after another. */
  delayMs?: number;
};

const ROW_HEIGHT = 38;

/** One horizontal bar per row, directly labeled, with its numbers also available as a table. */
export function BarPanel({ title, seriesLabel, data, delayMs = 0 }: BarPanelProps) {
  const config = { value: { label: seriesLabel } } satisfies ChartConfig;
  const reducedMotion = useReducedMotion();

  return (
    <section
      className="reveal lift rounded-lg border-2 border-foreground bg-card p-5"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <h2 className="text-xl font-bold">{title}</h2>
      <ChartContainer config={config} className="mt-4 aspect-auto w-full" style={{ height: data.length * ROW_HEIGHT }}>
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 44, top: 0, bottom: 0 }} barCategoryGap={8}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="label" width={112} tickLine={false} axisLine={false} tick={{ fill: "var(--foreground)", fontSize: 12 }} />
          <ChartTooltip cursor={{ fill: "var(--muted)" }} content={<ChartTooltipContent hideIndicator />} />
          <Bar
            dataKey="value"
            radius={[0, 4, 4, 0]}
            barSize={18}
            isAnimationActive={!reducedMotion}
            animationBegin={delayMs + 200}
            animationDuration={900}
            animationEasing="ease-out"
          >
            {data.map((datum) => (
              <Cell key={datum.label} fill={datum.color} />
            ))}
            <LabelList dataKey="display" position="right" fill="var(--foreground)" fontSize={12} fontFamily="var(--font-code)" />
          </Bar>
        </BarChart>
      </ChartContainer>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-mono text-xs text-muted-foreground">Voir les données</summary>
        <table className="mt-2 w-full">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {data.map((datum) => (
              <tr key={datum.label} className="border-t border-foreground/20">
                <th scope="row" className="py-1 text-left font-normal">
                  {datum.label}
                </th>
                <td className="py-1 text-right font-mono">{datum.display}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
