import { ClerkProvider } from "@clerk/nextjs";
import { isGoogleAuthEnabled } from "@/lib/google-auth";

/** Clerk loads only on these pages, so the rest of the site ships none of its JavaScript. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const page = <div className="mx-auto grid max-w-md gap-6 px-4 py-14">{children}</div>;
  return isGoogleAuthEnabled ? <ClerkProvider>{page}</ClerkProvider> : page;
}
