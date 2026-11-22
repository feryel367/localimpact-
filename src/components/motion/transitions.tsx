import { Suspense, ViewTransition, type CSSProperties, type ReactNode } from "react";

/**
 * Fades the old page out and lets the new one rise in on navigation.
 * It must wrap each page, not a layout: layouts persist, so they never enter or exit.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      {children}
    </ViewTransition>
  );
}

/** A Suspense boundary whose skeleton fades out while the real content rises in. */
export function SuspenseReveal({ fallback, children }: { fallback: ReactNode; children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <ViewTransition exit="skeleton-out" default="none">
          {fallback}
        </ViewTransition>
      }
    >
      <ViewTransition enter="content-in" default="none">
        {children}
      </ViewTransition>
    </Suspense>
  );
}

const STAGGER_MS = 60;
const MAX_STAGGERED = 8;

/** Entrance delay for the nth item of a list, capped so long lists never feel slow. */
export const staggerStyle = (index: number, offsetMs = 0): CSSProperties => ({
  animationDelay: `${offsetMs + Math.min(index, MAX_STAGGERED) * STAGGER_MS}ms`,
});
