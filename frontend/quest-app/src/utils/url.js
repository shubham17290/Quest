// Only http/https URLs may be rendered as live links or image sources.
// User-supplied values like javascript:/data: must never reach an href/src.
export function safeHttpUrl(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function isSafeHttpUrl(value) {
  return safeHttpUrl(value) !== null;
}

export const httpUrlRule = (value) =>
  !value || isSafeHttpUrl(value) || "Enter a valid http:// or https:// URL";
