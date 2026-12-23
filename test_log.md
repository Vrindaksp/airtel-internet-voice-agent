# Test log (23 December 2026)

Every result below is a **chat** test in the Bolna dashboard. No **voice call** has been made, so latency is not measured.
Per-case results and pass rules are in `tests.csv`: 12 pass, 4 partly tested, 10 not run.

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

## Not yet tested
Voice calls, Hindi speech, live transfer, wrong class key, slow and drops, no signal, one device, plan change, old ticket, angry caller.

## Cost and latency
- Chat uses a little credit: the dashboard showed $4.92 before testing and $4.83 after.
- Voice: $0.06 per minute Standard rate (dashboard), at most about $0.30 for a 300 s call.
- Latency median and worst: not measured.
