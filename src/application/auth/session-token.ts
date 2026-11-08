const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

export const newSessionToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));

/** Only this hash is stored: a leaked database cannot be used to open sessions. */
export async function hashSessionToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return toHex(new Uint8Array(digest));
}
