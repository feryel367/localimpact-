import { Radio } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { UserNav } from "./user-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground bg-background/95 backdrop-blur-sm [view-transition-name:site-header]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <Link href="/" className="flex items-center gap-2 font-heading text-lg font-extrabold tracking-tight">
          <span className="grid size-8 place-items-center rounded-md bg-signal text-foreground">
            <Radio className="size-5" aria-hidden />
          </span>
          LocalImpact
        </Link>
        {/* The session is read at request time: the rest of the page never waits for it. */}
        <Suspense fallback={<Skeleton className="h-8 w-56" />}>
          <UserNav />
        </Suspense>
      </div>
    </header>
  );
}
