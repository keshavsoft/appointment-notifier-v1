export function parseJoinInput(rawValue) {
  const trimmed = String(rawValue || "").trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed.oid === "string") {
        return parsed.oid.trim();
      }
    } catch {
      return "";
    }
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed);
      return String(url.searchParams.get("oid") || "").trim();
    } catch {
      return "";
    }
  }

  return trimmed;
}
