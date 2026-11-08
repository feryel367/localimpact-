/** Google sign-in is optional: without Clerk keys the app runs on email and password alone. */
export const isGoogleAuthEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
