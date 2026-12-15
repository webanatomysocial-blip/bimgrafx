type Level = "info" | "warn" | "error";

/** One JSON line per event. Never pass passwords, tokens or request bodies here. */
export function log(level: Level, message: string, meta: Record<string, unknown> = {}) {
  const line = JSON.stringify({ time: new Date().toISOString(), level, message, ...meta });
  if (level === "error") console.error(line);
  else console.log(line);
}
