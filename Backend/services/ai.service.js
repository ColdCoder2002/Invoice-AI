import { getLlmConfig, isLlmConfigured } from "../config/llm.js";
import ApiError from "../utils/ApiError.js";

const callLlm = async (prompt, input) => {
  const { baseUrl, model, apiKey, timeoutMs } = getLlmConfig();

  let response;
  try {
    response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: prompt.system },
          { role: "user", content: prompt.build(input) },
        ],
        max_completion_tokens: 2000,
        response_format: {
          type: "json_schema",
          json_schema: { name: prompt.name, strict: true, schema: prompt.schema },
        },
      }),
    });
  } catch (error) {
    throw new ApiError(502, "AI service is unavailable, please try again", { cause: error });
  }

  if (response.status === 429) {
    throw new ApiError(429, "AI service limit reached, please try again later");
  }
  if (!response.ok) {
    const details = (await response.text()).slice(0, 300);
    throw new ApiError(502, "AI service is unavailable, please try again", {
      cause: new Error(`LLM ${response.status}: ${details}`),
    });
  }
  return response.json();
};

// Model ke output pe bharosa mat karo: JSON aur required fields dono check karo
const parseOutput = (completion, schema) => {
  const choice = completion.choices?.[0];
  try {
    if (choice?.finish_reason !== "stop") throw new Error(`Stopped: ${choice?.finish_reason}`);
    const data = JSON.parse(choice.message.content);
    const missing = schema.required.filter((key) => typeof data?.[key] !== "string" || !data[key].trim());
    if (missing.length > 0) throw new Error(`Missing fields: ${missing.join(", ")}`);
    return Object.fromEntries(schema.required.map((key) => [key, data[key]]));
  } catch (error) {
    throw new ApiError(502, "AI returned an unreadable response, please try again", { cause: error });
  }
};

export const ai = {
  async generate(prompt, input) {
    if (!isLlmConfigured()) throw new ApiError(503, "AI service is not configured");
    return parseOutput(await callLlm(prompt, input), prompt.schema);
  },
};
