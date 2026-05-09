import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_PHASE_COOKIE = "canon_admin_phase";
const HMAC_PURPOSE = "canon-phase-admin:v1";
const COOKIE_PATH = "/admin";

export function adminPhaseCookiePath() {
  return COOKIE_PATH;
}

export function mintAdminPhaseToken(secret: string): string {
  return createHmac("sha256", secret).update(HMAC_PURPOSE).digest("hex");
}

export function isValidAdminPhaseSession(
  cookieValue: string | undefined,
  envSecret: string
): boolean {
  if (!cookieValue || !envSecret) return false;
  try {
    const expected = mintAdminPhaseToken(envSecret);
    const a = Buffer.from(cookieValue, "hex");
    const b = Buffer.from(expected, "hex");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

/** Constant-length compare for login form (sha256 of both inputs). */
export function safeComparePlainSecrets(a: string, b: string): boolean {
  try {
    const ha = createHash("sha256").update(a, "utf8").digest();
    const hb = createHash("sha256").update(b, "utf8").digest();
    return timingSafeEqual(ha, hb);
  } catch {
    return false;
  }
}
