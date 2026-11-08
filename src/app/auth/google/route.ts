import { auth, clerkClient, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { useCases } from "@/container";
import { setSessionCookie } from "@/lib/session";

/** Turns the identity confirmed by Clerk into a regular LocalImpact session. */
export async function GET() {
  const profile = await currentUser();
  const email = profile?.primaryEmailAddress;
  if (!profile || !email || email.verification?.status !== "verified") redirect("/login");

  const { token, expiresAt } = await useCases.logInWithGoogle.execute({
    email: email.emailAddress,
    name: profile.fullName ?? email.emailAddress.split("@")[0],
  });
  await setSessionCookie(token, expiresAt);

  // The Clerk session has done its job: logging out must depend on ours alone.
  const { sessionId } = await auth();
  if (sessionId) await (await clerkClient()).sessions.revokeSession(sessionId);

  redirect("/reports");
}
