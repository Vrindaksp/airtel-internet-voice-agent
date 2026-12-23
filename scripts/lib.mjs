// Shared helpers. Secrets come from .env and are masked in everything printed or saved.
import { readFileSync, existsSync } from "node:fs";

const NAMES = ["BOLNA_API_KEY", "MESA_CLASS_KEY", "TRANSFER_NUMBER"];
export const env = {};
if (existsSync(".env"))
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_0-9]+)\s*=\s*(.*)$/);
    if (m && NAMES.includes(m[1])) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "").replace(/^Bearer\s+/i, "");
  }

// Accept a pasted header line or label by keeping only the key itself.
const SHAPE = { BOLNA_API_KEY: /\bbn-[A-Za-z0-9_-]+/, MESA_CLASS_KEY: /mesa-s\d-[A-Za-z0-9]+/ };
for (const [n, re] of Object.entries(SHAPE)) env[n] = env[n]?.match(re)?.[0] ?? env[n];

export const need =(...names) => {
  const missing = names.filter((n) => !env[n]);
  if (missing.length) { console.error("Missing in .env: " + missing.join(", ")); process.exit(1); }
};

export const mask = (text) =>
  NAMES.reduce((t, n) => (env[n] ? t.split(env[n]).join(`<${n}>`) : t), String(text));

export const unmask = (text) =>
  NAMES.reduce((t, n) => t.split(`<${n}>`).join(env[n] ?? `<${n}>`), text);
