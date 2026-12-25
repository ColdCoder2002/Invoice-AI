import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import { invoiceSummaryPrompt } from "../prompts/index.js";
import { ai } from "../services/ai.service.js";

const invoice = {
  invoiceNo: "INV-2026-0001",
  client: { name: "Acme" },
  status: "sent",
  dueDate: new Date("2026-01-31"),
  totalAmount: 100,
  lineItems: [{ description: "Work", quantity: 1, price: 100 }],
};

const mockReply = (content, { status = 200, finish = "stop" } = {}) =>
  jest.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify({ choices: [{ finish_reason: finish, message: { content } }] }), { status }),
  );

const run = () => ai.generate(invoiceSummaryPrompt, { invoice });

describe("ai service", () => {
  beforeEach(() => { process.env.LLM_API_KEY = "test"; });
  afterEach(() => { delete process.env.LLM_API_KEY; });

  test("returns only the expected fields", async () => {
    const fetchMock = mockReply(JSON.stringify({ summary: "S", nextStep: "N", extra: 1 }));
    expect(await run()).toEqual({ summary: "S", nextStep: "N" });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).response_format.json_schema.strict).toBe(true);
  });

  test.each([
    ["broken json", "{oops", {}, 502],
    ["missing field", '{"summary":"S"}', {}, 502],
    ["cut off reply", '{"summary":"S","nextStep":"N"}', { finish: "length" }, 502],
    ["provider limit", "", { status: 429 }, 429],
    ["provider error", "", { status: 500 }, 502],
  ])("handles %s", async (_name, content, options, statusCode) => {
    mockReply(content, options);
    await expect(run()).rejects.toMatchObject({ statusCode });
  });

  test("says so when no key is set", async () => {
    delete process.env.LLM_API_KEY;
    await expect(run()).rejects.toMatchObject({ statusCode: 503 });
  });
});
