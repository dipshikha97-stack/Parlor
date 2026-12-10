const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

export function llmConfig() {
  const apiKey = (process.env.OPENAI_API_KEY || "").trim();
  const model = (process.env.OPENAI_MODEL || "gpt-4o-mini").trim() || "gpt-4o-mini";
  return { apiKey, model, enabled: Boolean(apiKey) };
}

function messageText(content) {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map((part) => part?.text || part?.content || "").join("");
  }
  return "";
}

export async function chat(messages, options = {}) {
  const cfg = llmConfig();
  if (!cfg.enabled) {
    const error = new Error("NO_KEY");
    error.code = "NO_KEY";
    throw error;
  }
  const response = await fetch(OPENAI_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature: options.temperature ?? 0,
      max_tokens: options.maxTokens ?? 200,
    }),
    signal: AbortSignal.timeout(options.timeout ?? 25000),
  });
  const raw = await response.text();
  if (!response.ok) {
    const error = new Error(`OpenAI ${response.status}`);
    error.status = response.status;
    throw error;
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    const error = new Error("OpenAI returned non-JSON");
    error.status = 502;
    throw error;
  }
  const text = messageText(data?.choices?.[0]?.message?.content);
  if (!text.trim()) {
    const error = new Error("OpenAI returned an empty reply");
    error.status = 502;
    throw error;
  }
  return text;
}
