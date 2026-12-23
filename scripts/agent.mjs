// node scripts/agent.mjs me | voices | deploy | get | execs
// deploy creates the agent (or updates it if agent_id.txt exists), then reads it back into agent.json.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { need, mask, unmask, env } from "./lib.mjs";
need("BOLNA_API_KEY");
const api = async (method, path, body) => {
  const r = await fetch("https://api.bolna.ai" + path, {
    method, body: body && JSON.stringify(body), signal: AbortSignal.timeout(30000),
    headers: { Authorization: "Bearer " + env.BOLNA_API_KEY, "Content-Type": "application/json" },
  });
  const text = await r.text();
  if (!r.ok) { console.error(`HTTP ${r.status} ${method} ${path}: ${mask(text).slice(0, 1500)}`); process.exit(1); }
  return JSON.parse(text);
};
const show = (x) => console.log(mask(JSON.stringify(x, null, 1)));
const id = existsSync("agent_id.txt") ? readFileSync("agent_id.txt", "utf8").trim() : "";

function build() {
  need("MESA_CLASS_KEY");
  // No Transfer Call tool: choosing transfer only speaks a line (see DECISIONS.md).
  const tools = JSON.parse(unmask(readFileSync("tools/tools.json", "utf8")));
  const voice = JSON.parse(readFileSync("voice.json", "utf8"));
  const api_tools = {
    tools: tools.map(({ value, ...t }) => t),
    tools_params: Object.fromEntries(tools.map((t) => [t.name,
      t.key === "transfer_call" ? { ...t.value, param: JSON.stringify(t.value.param) } : t.value])),
  };
  const prompt = readFileSync("prompt.md", "utf8");
  return {
    agent_config: {
      agent_name: "Airtel internet support",
      agent_welcome_message: "Hello, this is Asha from Airtel internet support. What problem are you having with your internet?",
      tasks: [{
        task_type: "conversation",
        toolchain: { execution: "parallel", pipelines: [["transcriber", "llm", "synthesizer"]] },
        tools_config: {
          llm_agent: { agent_type: "simple_llm_agent", agent_flow_type: "streaming",
            llm_config: { provider: "openai", model: "gpt-5.4-mini", max_tokens: 200, temperature: 1 } },
          transcriber: { provider: "deepgram", model: "nova-3", language: "en", stream: true,
            encoding: "linear16", sampling_rate: 16000, endpointing: 700, keywords: "Airtel,Xstream,fiber,ticket,recharge" },
          synthesizer: { ...voice, stream: true, buffer_size: 150, audio_format: "wav" },
          input: { provider: "plivo", format: "wav" },
          output: { provider: "plivo", format: "wav" },
          api_tools,
          // English and Hindi each get their own listening model; Bolna switches by what the caller speaks.
          multilingual_config: { enabled: true, active_language: "en", language_switch_trigger: "requested_or_auto_detected",
            languages: {
              en: { transcriber: { language: "en" }, synthesizer: voice, system_prompt: prompt },
              hi: { transcriber: { language: "hi" }, system_prompt: prompt + readFileSync("prompt_hindi.md", "utf8"),
                synthesizer: { ...voice, provider_config: { ...voice.provider_config, language: "hi" } } },
            } },
        },
        task_config: { call_terminate: 300, hangup_after_silence: 20, number_of_words_for_interruption: 2 },
      }],
    },
    agent_prompts: { task_1: { system_prompt: prompt } },
  };
}

const cmd = process.argv[2];
if (cmd === "wrongkey") {
  // Test case 10: a separate copy of the agent with an invalid class key. The live agent is not touched.
  env.MESA_CLASS_KEY = "invalid-test-key";
  process.env.MESA_CLASS_KEY = "invalid-test-key";
  const body = build();
  const tools = body.agent_config.tasks[0].tools_config.api_tools.tools_params;
  for (const t of Object.values(tools)) if (t.api_token) t.api_token = "Bearer invalid-test-key";
  body.agent_config.agent_name = "Airtel wrong key test";
  const copy = process.argv[3];
  console.log(copy ? (await api("PUT", "/v2/agent/" + copy, body)).state ?? "copy updated" : (await api("POST", "/v2/agent", body)).agent_id);
} else if (cmd === "me") {
  const me = await api("GET", "/user/me");
  console.log("wallet:", me.wallet, "| concurrency:", JSON.stringify(me.concurrency ?? null));
} else if (cmd === "voices") {
  const p = await api("GET", "/api/v1/voice-config/tts/providers?language=en");
  show(p);
} else if (cmd === "deploy") {
  const body = build();
  if (id) show(await api("PUT", "/v2/agent/" + id, body));
  else {
    const made = await api("POST", "/v2/agent", body);
    writeFileSync("agent_id.txt", made.agent_id);
    show(made);
  }
  const saved = await api("GET", "/v2/agent/" + readFileSync("agent_id.txt", "utf8").trim());
  writeFileSync("agent.json", mask(JSON.stringify(saved, null, 2)));
  const t = saved.tasks?.[0];
  console.log("read back:", JSON.stringify({
    llm: t?.tools_config?.llm_agent?.llm_config?.model, voice: t?.tools_config?.synthesizer?.provider,
    tools: (t?.tools_config?.api_tools?.tools ?? []).map((x) => x.name),
    max_seconds: t?.task_config?.call_terminate,
    prompt_chars: saved.agent_prompts?.task_1?.system_prompt?.length,
  }));
} else if (cmd === "get") show(await api("GET", "/v2/agent/" + id));
else if (cmd === "execs") show(await api("GET", `/v2/agent/${id}/executions?page_size=10`));
else console.log("usage: me | voices | deploy | get | execs");
