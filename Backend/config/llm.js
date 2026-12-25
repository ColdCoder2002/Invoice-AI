import Anthropic from "@anthropic-ai/sdk";

let client;

export const LLM_MODEL = process.env.LLM_MODEL || "claude-opus-5-6";

export const isLlmConfigured = () => Boolean(process.env.ANTHROPIC_API_KEY);

export const getLlm = () => {
  if (!client) client = new Anthropic({ timeout: 60_000, maxRetries: 1 });
  return client;
};
