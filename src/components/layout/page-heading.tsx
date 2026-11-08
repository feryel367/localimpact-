import type { ReactNode } from "react";

type PageHeadingProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
};

export function PageHeading({ eyebrow, title, children }: PageHeadingProps) {
  return (
    <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-mono text-xs font-medium tracking-widest text-signal-ink uppercase">{eyebrow}</p>
        <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">{title}</h1>
      </div>
      {children}
    </div>
  );
}
