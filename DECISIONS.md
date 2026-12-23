# Decisions

- No Telegram. Why: not needed for this use case. Rejected: a Telegram notification.
- A caller who asks for a human chooses between a ticket and a transfer. Why: the caller controls the next step. Rejected: transferring at once, as the case study's scenario 7 describes.
- LLM gpt-5.4-mini at temperature 1. Why: recommended for voice, and GPT-5 models reject other temperatures. Rejected: gpt-4.1-mini (Bolna says it stops working on 31 Dec 2026).
- Deepgram nova-3 "multi" with endpointing 400. Why: Hindi and English in one call, and pauses inside phone numbers. Rejected: a separate agent per language.
- Sarvam bulbul:v3 voice. Why: Indian voice. Not yet checked by ear or for price tier.
- Max call length 300 seconds. Why: $4 of credit. Rejected: no limit.
- X-Mesa-Soft-Errors header on every tool. Why: the agent can read error replies. Rejected: letting non-2xx bodies be dropped.
- "Ask for a human" offers ticket or transfer once; transfer needs a phone call, to be confirmed. 
- No transfer number for now; Transfer Call is left out and the agent says live transfer is not connected. Why: the student will add it later. Rejected: a dummy number, which could dial a stranger or drop the call.
