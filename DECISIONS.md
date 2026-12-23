# Decisions

- No Telegram. Why: not needed for this use case. Rejected: a Telegram notification.
- A caller who asks for a human chooses between a ticket and a transfer. Why: the caller controls the next step. Rejected: transferring at once, as the case study's scenario 7 describes.
- LLM gpt-5.4-mini at temperature 1. Why: recommended for voice, and GPT-5 models reject other temperatures. Rejected: gpt-4.1-mini (Bolna says it stops working on 31 Dec 2026).
- Deepgram nova-3, Hindi setting (saved by Bolna as "hi" from "multi-hi"), endpointing 400. Plain "multi" was rejected. Why: Hindi and English in one call, and pauses inside phone numbers. Rejected: a separate agent per language.
- Sarvam bulbul:v3 voice. Why: Indian voice. Not yet checked by ear or for price tier.
- Max call length 300 seconds. Why: $4 of credit. Rejected: no limit.
- X-Mesa-Soft-Errors header on every tool. Why: the agent can read error replies. Rejected: letting non-2xx bodies be dropped.
- Bolna multilingual setup: English (default) and Hindi, each with its own Deepgram listening language and Sarvam voice, switching automatically. Why: the caller may use either. Rejected: a single Hindi or mixed setting.
- No real transfer (student's decision). Choosing transfer only says "I am connecting you to a call"; nobody is connected. Why: it shows the feature exists. Rejected: Bolna Transfer Call with a live number, which was configured earlier and removed. The case study expects Transfer Call.
