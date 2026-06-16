/**
 * URL helpers shared by the compliance-check flow.
 *
 * These were previously inline in ComplianceCheck.tsx; extracted here so the
 * normalization rules are unit-testable in isolation.
 */

/**
 * Normalize a user-entered site URL to a canonical `https://…` form.
 * Strips any leading `http://` / `https://` the user typed and forces https.
 * Whitespace is trimmed. Returns an empty string for blank input.
 */
export function normalizeComplianceUrl(input: string): string {
  const trimmed = (input ?? "").trim();
  if (!trimmed) return "";

  let clean = trimmed;
  if (clean.startsWith("https://")) {
    clean = clean.replace("https://", "");
  }
  if (clean.startsWith("http://")) {
    clean = clean.replace("http://", "");
  }
  return "https://" + clean;
}

/**
 * Returns true when `candidate` is non-blank and not already present in `list`.
 * Mirrors the guard used when adding extra URLs to a scan.
 */
export function canAddUrl(candidate: string, list: readonly string[]): boolean {
  return candidate.trim().length > 0 && !list.includes(candidate);
}
