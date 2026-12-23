# Test log (23 December 2026)

Results below are **chat** tests in the Bolna dashboard unless marked **voice call**.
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

## Voice call 1 (web call, 23 December, 178 s, $0.17)
- Verification **failed**: the numbers heard were not sandbox test accounts, and one test number arrived in pieces with the wrong digit count. Asha kept asking for the whole number.
- An unverified caller asking for a person heard "I am connecting you to a call". No ticket was raised.
- Model time to first token: median 331 ms, worst 414 ms. Speech time to first audio: median about 174 ms, worst 686 ms. End-to-end response delay was not measured.
- Fix after the call: join digits spoken in pieces, stop after two failed lookups, wait longer for pauses (400 to 700 ms). Retested in **chat** only.
- An earlier 14 s call ($0.03) ended before any check.

## Voice call 2 (web call, 23 December, 116 s, $0.11): line fault path works
- Pass: number heard and read back, verification, outage check, line test, fiber box fix step, "okay wait" not taken as yes, Hindi understood and answered in Hindi, transfer or ticket question, "I am connecting you to a call".
- Not covered by voice: saying yes to a ticket, reading and repeating the ticket ID.
- Seen: the ticket question and the two option question were in English although the caller spoke Hindi.
- Model time to first token: median 356 ms, worst 738 ms (10 turns). Speech time to first audio: median 175 ms, worst 193 ms. End-to-end response delay was not measured.
