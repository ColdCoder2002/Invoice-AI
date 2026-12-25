import crypto from "node:crypto";
import { describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import { app } from "../app.js";
import Invoice from "../models/invoice.model.js";
import Organization from "../models/organization.model.js";
import { ai } from "../services/ai.service.js";
import { paymentGateway } from "../services/razorpay.service.js";
import { api, createClient, createInvoice, invoiceBody, registerAndLogin, setStatus } from "./helpers.js";

const mockLink = (id) =>
  jest.spyOn(paymentGateway, "createLink").mockResolvedValue({ id, short_url: `https://rzp.io/i/${id}` });

const sendWebhook = (linkId, notes, signature) => {
  const body = JSON.stringify({
    event: "payment_link.paid",
    payload: { payment_link: { entity: { id: linkId, notes } }, payment: { entity: { id: "pay_1" } } },
  });
  const valid = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET).update(body).digest("hex");
  return request(app)
    .post(`${api}/webhooks/razorpay`)
    .set("Content-Type", "application/json")
    .set("x-razorpay-signature", signature ?? valid)
    .send(body);
};

describe("invoice payments", () => {
  test("link is not available for drafts and is created only once", async () => {
    const createLink = mockLink("plink_1");
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await agent.post(`${api}/payments/invoices/${invoice._id}/link`).expect(400);
    await setStatus(agent, invoice._id, "sent");
    await agent.post(`${api}/payments/invoices/${invoice._id}/link`).expect(200);
    await agent.post(`${api}/payments/invoices/${invoice._id}/link`).expect(200);
    expect(createLink).toHaveBeenCalledTimes(1);
    expect(createLink.mock.calls[0][0].amount).toBe(1250.5);
  });

  test("webhook marks invoice paid once, even when repeated", async () => {
    mockLink("plink_1");
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await setStatus(agent, invoice._id, "sent");
    await agent.post(`${api}/payments/invoices/${invoice._id}/link`).expect(200);

    await sendWebhook("plink_1", { type: "invoice" }).expect(200);
    await sendWebhook("plink_1", { type: "invoice" }).expect(200);

    const saved = await Invoice.findById(invoice._id);
    expect(saved.status).toBe("paid");
    expect(saved.paymentId).toBe("pay_1");
    expect(saved.statusHistory.filter((h) => h.status === "paid")).toHaveLength(1);
  });

  test("rejects a wrong signature", async () => {
    await sendWebhook("plink_1", {}, "bad").expect(400);
    await sendWebhook("plink_1", {}, "0".repeat(64)).expect(400);
  });

  test("manual paid closes the open payment link", async () => {
    mockLink("plink_1");
    const cancel = jest.spyOn(paymentGateway, "cancelLink").mockResolvedValue();
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await setStatus(agent, invoice._id, "sent");
    await agent.post(`${api}/payments/invoices/${invoice._id}/link`).expect(200);
    await setStatus(agent, invoice._id, "paid").expect(200);
    expect(cancel).toHaveBeenCalledWith("plink_1");
  });
});

describe("plans", () => {
  test("free plan stops at 10 invoices a month", async () => {
    const { agent } = await registerAndLogin();
    const client = await createClient(agent);
    for (let i = 0; i < 10; i += 1) {
      await agent.post(`${api}/invoices`).send(invoiceBody(client._id)).expect(201);
    }
    await agent.post(`${api}/invoices`).send(invoiceBody(client._id)).expect(403);
  });

  test("paid upgrade activates pro for 30 days exactly once", async () => {
    mockLink("plink_sub");
    const { agent, user } = await registerAndLogin();
    await agent.post(`${api}/billing/upgrade`).expect(201);
    await sendWebhook("plink_sub", { type: "subscription" }).expect(200);
    const first = (await Organization.findById(user.org._id)).planExpiresAt.getTime();
    await sendWebhook("plink_sub", { type: "subscription" }).expect(200);
    expect((await Organization.findById(user.org._id)).planExpiresAt.getTime()).toBe(first);
    expect(Math.round((first - Date.now()) / 86_400_000)).toBe(30);
    expect((await agent.get(`${api}/billing`)).body.data.plan).toBe("pro");
  });

  test("ai is pro only and an expired plan counts as free", async () => {
    const generate = jest.spyOn(ai, "generate").mockResolvedValue({ subject: "Hi", body: "Please pay" });
    const { agent, user } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await setStatus(agent, invoice._id, "sent");
    const url = `${api}/ai/invoices/${invoice._id}/reminder`;
    await agent.post(url).expect(403);

    const setExpiry = (ms) =>
      Organization.updateOne({ _id: user.org._id }, { plan: "pro", planExpiresAt: new Date(Date.now() + ms) });
    await setExpiry(-1000);
    await agent.post(url).expect(403);
    await setExpiry(60_000);
    const res = await agent.post(url).send({ tone: "firm" }).expect(200);
    expect(res.body.data.subject).toBe("Hi");
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
