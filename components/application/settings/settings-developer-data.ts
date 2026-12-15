/**
 * Fixed data for the settings modal's Developer page: the local server and
 * file locations, the log levels, the personal access tokens and the choices
 * offered when generating one. Everything is deterministic (no clock, no
 * `Math.random()`), so server and client renders match.
 */

export const DEVELOPER_SERVER_PORT = 4517;
export const DEVELOPER_SERVER_ADDRESS = `http://localhost:${DEVELOPER_SERVER_PORT}`;
export const DEVELOPER_LOGS_PATH = "~/Library/Logs/BoardUI";
export const DEVELOPER_CONFIG_PATH = "~/.boardui/config.json";

export type DeveloperLogLevel = "error" | "warning" | "info" | "debug" | "trace";

export const DEVELOPER_LOG_LEVELS: { id: DeveloperLogLevel; label: string; description: string }[] = [
  { id: "error", label: "Error", description: "Only failures that stop a task." },
  { id: "warning", label: "Warning", description: "Failures, plus anything that needed a retry." },
  { id: "info", label: "Info", description: "Task starts, tool calls and results." },
  { id: "debug", label: "Debug", description: "Adds request timings and agent steps." },
  { id: "trace", label: "Trace", description: "Everything, prompts and file paths included." },
];

/** The page's switches and picks, as they are now and as a reset leaves them. */
export interface DeveloperPrefs {
  developerMode: boolean;
  toolDetails: boolean;
  server: boolean;
  logLevel: DeveloperLogLevel;
}

export const DEVELOPER_DEFAULTS: DeveloperPrefs = {
  developerMode: false,
  toolDetails: false,
  server: false,
  logLevel: "info",
};

export const DEVELOPER_INITIAL: DeveloperPrefs = {
  developerMode: true,
  toolDetails: true,
  server: true,
  logLevel: "debug",
};

/* ------------------------------------------------------------------ tokens */

export type DeveloperTokenAccess = "read" | "write";

export const DEVELOPER_TOKEN_ACCESS: { id: DeveloperTokenAccess; label: string; description: string }[] = [
  { id: "read", label: "Read only", description: "List projects, chats and files." },
  { id: "write", label: "Read and write", description: "Also start agents and edit files." },
];

export type DeveloperTokenExpiry = "7d" | "30d" | "90d" | "1y" | "never";

export const DEVELOPER_TOKEN_EXPIRY: { id: DeveloperTokenExpiry; label: string; expires: string }[] = [
  { id: "7d", label: "7 days", expires: "Expires 10 Dec 2026" },
  { id: "30d", label: "30 days", expires: "Expires 2 Jan 2027" },
  { id: "90d", label: "90 days", expires: "Expires 3 Mar 2027" },
  { id: "1y", label: "1 year", expires: "Expires 3 Dec 2027" },
  { id: "never", label: "No expiry", expires: "Never expires" },
];

export interface DeveloperToken {
  id: string;
  name: string;
  /** Last four characters of the secret; the rest is never shown again. */
  last4: string;
  access: DeveloperTokenAccess;
  lastUsed: string;
  expires: string;
  /** "soon" and "expired" show the expiry as a yellow or rose chip. */
  state: "active" | "soon" | "expired";
}

export const DEVELOPER_TOKENS: DeveloperToken[] = [
  {
    id: "pat_8f2c",
    name: "Raycast extension",
    last4: "7c1d",
    access: "read",
    lastUsed: "Used 2 hours ago",
    expires: "Expires 12 Jan 2027",
    state: "active",
  },
  {
    id: "pat_41d9",
    name: "Release script",
    last4: "e94b",
    access: "write",
    lastUsed: "Used yesterday",
    expires: "Expires in 5 days",
    state: "soon",
  },
  {
    id: "pat_0b77",
    name: "Old laptop",
    last4: "a0f3",
    access: "read",
    lastUsed: "Used 3 months ago",
    expires: "Expired 28 Nov 2026",
    state: "expired",
  },
];

const SECRET_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/**
 * A believable token secret, seeded so the demo makes no random calls (a
 * real app gets the secret from its API). Same seed, same secret.
 */
export function makeDeveloperSecret(seed: number): string {
  let state = (seed * 2654435761) >>> 0 || 1;
  let body = "";
  for (let index = 0; index < 36; index += 1) {
    // mulberry32 step
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    body += SECRET_ALPHABET[Math.floor(value * SECRET_ALPHABET.length)];
  }
  return `bui_pat_${body}`;
}
