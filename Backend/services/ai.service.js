import Anthropic from "@anthropic-ai/sdk";
import { getLlm, isLlmConfigured, LLM_MODEL } from "../config/llm.js";
import ApiError from "../utils/ApiError.js";

const parseJson = (text) => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new ApiError(502, "AI returned an unreadable response, please try again", { cause: error });
  }
};

export const ai = {
  async generate(prompt, input) {
    if (!isLlmConfigured()) throw new ApiError(503, "AI service is not configured");

    let response;
    try {
      response = await getLlm().beta.messages.create({
        model: LLM_MODEL,
        max_tokens: 16000,
        system: prompt.system,
        messages: [{ role: "user", content: prompt.build(input) }],
        output_config: {
          effort: "low",
          format: { type: "json_schema", schema: prompt.schema },
        },
        // Model mana kare to API khud dusre model pe try karti hai
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) {
        throw new ApiError(429, "AI service is busy, please try again in a minute", { cause: error });
      }
      throw new ApiError(502, "AI service is unavailable, please try again", { cause: error });
    }

    // refusal, max_tokens ya schema failure ka output use nahi karna
    if (response.stop_reason !== "end_turn") {
      throw new ApiError(502, "AI could not complete this request, please try again");
    }
    const text = response.content.filter((block) => block.type === "text").map((block) => block.text).join("");
    return parseJson(text);
  },
};
