// Calls every mock endpoint with good and bad inputs and writes probe.md.
import { writeFileSync } from "node:fs";
import { env, need, mask } from "./lib.mjs";
need("MESA_CLASS_KEY");
const BASE = "https://api-production-ace1b4c4.up.railway.app/v1/telecom";
const acc = (m, l) => ["GET", `/accounts?mobile=${m}&account_last4=${l}`];
const ticket = (b) => ["POST", "/tickets", { mobile: "9100000204", issue: "no_internet", priority: "P2", summary: "Probe", ...b }];
const cases = [
  ["verify Rohit", ...acc("9100000201", "4821")],
  ["verify Sneha", ...acc("9100000202", "1137")],
  ["verify Kiran", ...acc("9100000204", "3388")],
  ["wrong last 4", ...acc("9100000202", "0000")],
  ["unknown number", ...acc("9100000999", "1234")],
  ["outage yes", "GET", "/outages?pincode=560034"],
  ["outage no", "GET", "/outages?pincode=400076"],
  ["bad pincode", "GET", "/outages?pincode=5600"],
  ["line test ok", "POST", "/line-test", { mobile: "9100000201" }],
  ["line test fault", "POST", "/line-test", { mobile: "9100000204" }],
  ["line test unknown", "POST", "/line-test", { mobile: "9100000999" }],
  ["ticket", ...ticket({})],
  ["ticket bad issue", ...ticket({ issue: "wifi" })],
  ["ticket bad priority", ...ticket({ priority: "P9" })],
  ["wrong key", ...acc("9100000204", "3388"), undefined, { key: "wrong" }],
  ["wrong key, soft errors", ...acc("9100000204", "3388"), undefined, { key: "wrong", soft: true }],
  ["wrong path", "GET", "/nothing"],
];
let out = "# API probe\n\n| Case | HTTP | ms | Reply |\n|---|---|---|---|\n";
for (const [name, method, path, body, opt = {}] of cases) {
  const headers = { Authorization: "Bearer " + (opt.key ?? env.MESA_CLASS_KEY), "Content-Type": "application/json" };
  if (opt.soft) headers["X-Mesa-Soft-Errors"] = "1";
  const t = Date.now();
  try {
    const r = await fetch(BASE + path, { method, headers, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    out += `| ${name} | ${r.status} | ${Date.now() - t} | \`${mask(await r.text()).replace(/\|/g, "/")}\` |\n`;
  } catch (e) { out += `| ${name} | - | ${Date.now() - t} | ${e.name} |\n`; }
}
writeFileSync("probe.md", out);
console.log(out);
