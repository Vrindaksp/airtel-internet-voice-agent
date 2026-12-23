# Airtel internet support voice agent: spec

Source of truth: the case study PDF. Inbound. Sandbox today is 2026-12-23.

## Problem
"My internet is not working" is a symptom. The agent finds which layer failed (account, area, line, home equipment, device), gives one clear next step, and never claims more than a tool returned.

## Main flow
1. Ask, if not already clear: home Wi-Fi/fiber or mobile data, and fully down, slow or dropping.
2. Verify: 10-digit mobile (drop +91, read it back), then last 4 of the account number. `verify_account`. No account detail before `verified: true`.
3. Data left is 0: say so with the plan date. Stop. Offer a human for a recharge.
4. `check_outage` with the returned pincode. Outage: cause and fix time. Stop. Ticket only if asked.
5. Home broadband: `run_line_test`. Fault: read the self-fix, ask "did that help?".
6. Still broken: read the summary back, get a clear yes, `raise_ticket`, read the ID one character at a time, state the SLA.

## Problem types
| Caller's problem | Handling | Issue |
|---|---|---|
| Home internet down | verify, outage, line test, self-fix, ticket | `no_internet` |
| Mobile data stopped | verify, data, outage, then data on + airplane mode off/on + restart. No line test | `no_signal` |
| Slow speed | verify, data, outage, line test (home only) | `slow_speed` |
| Drops on and off | As slow. Record the pattern in the summary | `slow_speed` |
| No mobile signal, calls failing | verify, outage, restart | `no_signal` |
| Wi-Fi shows but no internet, or one device only | Ask about other devices. One: restart it, rejoin Wi-Fi. All: home-down path | `no_internet` |
| Data used up | Data and plan date from the tool. Offer a human | none |
| Billing, plan expired or change, new connection | Ticket (P3) or human | `billing` / `other` |
| Old ticket status, Wi-Fi password, anything else | Say there is no tool for it. Offer a human | none |

The advice steps are our design choice, not from the tools. No factory reset, no opening equipment.

## Rules
- Wrong last 4: ask once more, then offer a human. Unknown number (404): same.
- Line test ok but still broken: one safe restart step, then offer a P3 ticket.
- "Hmm", "okay wait", silence or a question is not a yes. Never a second ticket for the same problem.
- Priority: `recommended_priority`, else P3.
- Repeat a ticket ID without calling the tool again.
- Tool failure (401, 500, timeout): fixed failure line, invent nothing, offer a human.
- Short sentences, one question at a time. English by default; follow into Hindi or Hinglish. Never re-ask what was said.
- Anger or several problems: acknowledge once, connectivity first.

## Human requests
Verified caller: ask once, "I can transfer you to a person now, or raise a ticket for our team. Which would you like?"

| Choice | Next step |
|---|---|
| Transfer | 2-line summary (who, issue, what was tried), then Transfer Call |
| Ticket | Get the problem if unknown, read summary, clear yes, `raise_ticket`, ID and SLA |
| Repeats the request, refuses both or does not choose | Transfer |

Not verified, verification failed twice, or a tool failed twice: no ticket option. Summary without account details, then Transfer Call.

## Endpoints
Base `https://api-production-ace1b4c4.up.railway.app/v1`, header `Authorization: Bearer <MESA_CLASS_KEY>`.

| Tool | Call | Errors in the PDF |
|---|---|---|
| verify_account | GET `/telecom/accounts` (mobile, account_last4) | 200 `verified:false`, 404 ACCOUNT_NOT_FOUND, 422, 401 |
| check_outage | GET `/telecom/outages` (pincode) | 422, 401 |
| run_line_test | POST `/telecom/line-test` (mobile) | 404, 401 |
| raise_ticket | POST `/telecom/tickets` (mobile, issue, priority, summary) | 422, 401 |

SLA: P1 4 hours, P2 24 hours, P3 48 hours.

## Probe results
Not run yet (waiting for the key in `.env`).

## Where we differ from the case study
- Scenario 7 expects summary then transfer. We first offer transfer or ticket (the student's design choice).
- The supplied `raise_ticket` description fires on a request for a human. Ours fires only after the caller picks the ticket.
- The PDF has no Telegram step; none is built.
