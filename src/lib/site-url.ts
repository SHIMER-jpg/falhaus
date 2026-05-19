import "server-only";
import { headers } from "next/headers";

/**
 * Resolves the public origin of the current deployment so we can hand
 * resellers a copyable absolute URL from the admin UI. Falls back to
 * `https://` + the request `host` header. If neither works (e.g. during
 * static analysis), returns an empty string and the caller should not
 * render the link.
 */
export async function getSiteOrigin(): Promise<string> {
  try {
    const h = await headers();
    const forwardedHost = h.get("x-forwarded-host");
    const host = forwardedHost ?? h.get("host");
    const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
    if (host) return `${proto}://${host}`;
  } catch {
    // headers() may throw outside a request context
  }
  return "";
}
