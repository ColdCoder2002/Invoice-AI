// Koi bhi OpenAI-compatible provider chalega. Default Groq hai, uska free tier hai.
// Local Ollama ke liye LLM_BASE_URL=http://localhost:11434/v1 rakho.
export const getLlmConfig = () => ({
  baseUrl: process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1",
  model: process.env.LLM_MODEL || "openai/gpt-oss-20b",
  apiKey: process.env.LLM_API_KEY,
  timeoutMs: 30_000,
});

export const isLlmConfigured = () => Boolean(process.env.LLM_API_KEY);
