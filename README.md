# Airtel internet support voice agent (MESA assessment)

"My internet is not working" has many causes. This Bolna inbound agent (Asha) finds the cause before acting: verify, data, outage, line test, safe fix, then a ticket only after a clear yes. A caller who asks for a person chooses transfer or ticket. Transfer is a demo: it only says "I am connecting you to a call". English and Hindi.

- Call it in a browser: https://vrindaksp.github.io/airtel-internet-voice-agent/
- Demo video (recreation, not a recording): https://vrindaksp.github.io/airtel-internet-voice-agent/demo.mp4
- Agent ID: `e27c8370-8712-4f66-bdac-e4f7b7a938b9`
- Stack: gpt-5.4-mini, Deepgram nova-3, Sarvam bulbul:v3, 300 s call limit.
- Backend: mock sandbox API from the case study.

| File | What it is |
|---|---|
| `prompt.md`, `prompt_hindi.md` | system prompt |
| `tools/tools.json` | tool definitions (keys are placeholders) |
| `tests.csv`, `test_log.md` | eval set and results (chat only so far) |
| `deck.pdf` | 10-slide pitch |
| `DECISIONS.md`, `SPEC.md` | choices and breakdown |

Run: copy `.env.example` to `.env`, fill it, then `node scripts/agent.mjs deploy`. Secret check: `node scripts/secret_scan.mjs`.

Limits: the second voice call passed verification, diagnosis and Hindi; raising a ticket by voice and end-to-end latency are not yet tested.
