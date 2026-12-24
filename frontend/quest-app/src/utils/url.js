// Only http/https URLs may be rendered as live links or image sources.
// User-supplied values like javascript:/data: must never reach an href/src.
//
// Bare domains typed by users (example.com/path, example.com:8080/path,
// localhost:3000) are accepted and normalized to https://… so bookmarks
// saved without a scheme still work. Relative/path-only values (/foo,
// ./foo, //host) are rejected: callers rely on null for those.
const HOST_LABEL = "[a-z0-9](?:[a-z0-9-]*[a-z0-9])?";
const BARE_HOST_RE = new RegExp(
  `^(?:localhost|${HOST_LABEL}(?:\\.${HOST_LABEL})+)(?::\\d{1,5})?(?:[/?#]|$)`,
  "i",
);

export function safeHttpUrl(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  let candidate = null;
  if (/^https?:\/\//i.test(trimmed)) {
    candidate = trimmed;
  } else if (BARE_HOST_RE.test(trimmed)) {
    // Bare host[:port][/path] with no scheme. This also covers
    // host:port, which would otherwise look like a scheme.
    candidate = `https://${trimmed}`;
  } else {
    // Any other scheme (javascript:, data:, mailto:, …), protocol-relative
    // (//host) and relative paths (/foo, ./foo, ../foo, ?q, #frag).
    return null;
  }

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(value) {
  return safeHttpUrl(value) !== null;
}

export const httpUrlRule = (value) =>
  !value ||
  (typeof value === "string" && !value.trim()) ||
  isSafeHttpUrl(value) ||
  "Enter a valid URL (e.g. example.com or https://example.com)";
