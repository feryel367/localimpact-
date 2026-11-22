import type { CSSProperties } from "react";

/** A number that counts up from zero in CSS. Assistive technologies read the real value. */
export function CountUp({ value }: { value: number }) {
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="count-up tabular-nums" style={{ "--count": value } as CSSProperties} />
    </>
  );
}
