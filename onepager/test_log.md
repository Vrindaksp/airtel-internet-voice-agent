# Test log (23 December 2026)

Every result below is a **chat** test in the Bolna dashboard. No **voice call** has been made, so latency is not measured.
Per-case results and pass rules are in `tests.csv`: 16 pass, 1 partly tested, 9 not run. All 15 P0 cases pass in chat (some on earlier prompt versions).

## Failures found and fixed
| Failure (chat) | Fix | Retest |
|---|---|---|
| Number not read back | prompt: read back 10 digits | pass when number given alone |
| Read back included 91 | prompt: never read the country code | pass in English |
| Human request: no two options | prompt: two option question | pass |
| Outage: refused person and ticket | prompt: outage keeps both choices | pass |
| Ticket option asked for the problem again | prompt: use the known problem | pass |
| Ticket raised without a yes | prompt: summary first, wait for yes | pass |
| Mobile data case asked mobile or home | prompt: verify at once | pass |
| Unverified caller offered a ticket | prompt: transfer only | pass |
| Ticket raised after "Did that help?" with no summary | prompt and tool: summary and "Shall I raise the ticket?" first | pass |

## Not yet tested
Voice calls, Hindi speech, slow and drops, no signal, one device, plan change, old ticket, angry caller.

There is no real transfer, by design.

## Cost and latency
- Chat uses a little credit: the dashboard showed $4.92 before testing and $4.81 after.
- Voice: $0.06 per minute Standard rate (dashboard), at most about $0.30 for a 300 s call.
- Latency median and worst: not measured.
