export type Mode = "readonly" | "default" | "allow-delete";

export interface Config {
  apiUrl: string;
  token: string;
  mode: Mode;
}

function isTruthy(value: string | undefined): boolean {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const apiUrl = env.GYMTRACKER_URL?.trim();
  const token = env.GYMTRACKER_TOKEN?.trim();
  if (!apiUrl) {
    throw new Error("GYMTRACKER_URL is required (base URL of your Gymtracker Worker).");
  }
  if (!token) {
    throw new Error("GYMTRACKER_TOKEN is required (create one from /api/tokens).");
  }
  const mode: Mode = isTruthy(env.GYMTRACKER_READONLY)
    ? "readonly"
    : isTruthy(env.GYMTRACKER_ALLOW_DELETE)
      ? "allow-delete"
      : "default";
  return { apiUrl, token, mode };
}

export function modeAllows(kind: "read" | "write" | "delete", mode: Mode): boolean {
  if (mode === "readonly") return kind === "read";
  if (mode === "default") return kind !== "delete";
  return true;
}
