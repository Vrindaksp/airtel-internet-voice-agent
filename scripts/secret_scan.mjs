// Fails if a key-like string, or a value from .env, is in any file git would publish or in git history.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { env } from "./lib.mjs";
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 5e7 });
const pattern = /(mesa-s\d-[A-Za-z0-9]{8,}|\bbn-[A-Za-z0-9]{16,}|\bsk-[A-Za-z0-9_-]{20,})/;
const bad = (text) => pattern.test(text) || Object.values(env).some((v) => v && v.length > 5 && text.includes(v));
const hits = git("ls-files", "--cached", "--others", "--exclude-standard").split("\n").filter(Boolean)
  .filter((f) => bad(readFileSync(f, "utf8")));
if (bad(git("log", "-p", "--all"))) hits.push("git history");
if (git("ls-files", ".env").trim()) hits.push(".env is tracked");
console.log(hits.length ? "FAIL: " + hits.join(", ") : "OK: no keys found");
process.exit(hits.length ? 1 : 0);
