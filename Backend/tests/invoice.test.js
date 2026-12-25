import { describe, expect, jest, test } from "@jest/globals";
import Client from "../models/client.model.js";
import Invoice from "../models/invoice.model.js";
import { mailer } from "../services/email.service.js";
import ApiError from "../utils/ApiError.js";
import { api, createClient, createInvoice, invoiceBody, registerAndLogin, setStatus } from "./helpers.js";

describe("create", () => {
  test("sets org, number and total on the server", async () => {
    const { agent, user } = await registerAndLogin();
    const invoice = await createInvoice(agent, { org: "aaaaaaaaaaaaaaaaaaaaaaaa", status: "paid" });
    expect(invoice.org).toBe(user.org._id);
    expect(invoice.status).toBe("draft");
    expect(invoice.totalAmount).toBe(1250.5);
    expect(invoice.invoiceNo).toMatch(/^INV-\d{4}-0001$/);
  });

  test("rejects invalid line items", async () => {
    const { agent } = await registerAndLogin();
    const client = await createClient(agent);
    await agent.post(`${api}/invoices`).send(invoiceBody(client._id, { lineItems: [] })).expect(400);
    await agent
      .post(`${api}/invoices`)
      .send(invoiceBody(client._id, { lineItems: [{ description: "x", quantity: 1, price: -5 }] }))
      .expect(400);
  });

  test("numbers never repeat after a delete", async () => {
    const { agent } = await registerAndLogin();
    const client = await createClient(agent);
    const create = async () => (await agent.post(`${api}/invoices`).send(invoiceBody(client._id)).expect(201)).body.data;
    const first = await create();
    await create();
    await agent.delete(`${api}/invoices/${first._id}`).expect(200);
    expect((await create()).invoiceNo).toMatch(/-0003$/);
  });

  test("parallel creates get unique numbers", async () => {
    const { agent } = await registerAndLogin();
    const client = await createClient(agent);
    const results = await Promise.all(
      Array.from({ length: 5 }, () => agent.post(`${api}/invoices`).send(invoiceBody(client._id))),
    );
    expect(new Set(results.map((r) => r.body.data.invoiceNo)).size).toBe(5);
  });

  test("continues from numbers that existed before the counter", async () => {
    const { agent, user } = await registerAndLogin();
    const client = await createClient(agent);
    const year = new Date().getFullYear();
    await Invoice.create({ ...invoiceBody(client._id), org: user.org._id, invoiceNo: `INV-${year}-0007` });
    const res = await agent.post(`${api}/invoices`).send(invoiceBody(client._id)).expect(201);
    expect(res.body.data.invoiceNo).toBe(`INV-${year}-0008`);
  });
});

describe("status machine", () => {
  test("allows valid and rejects invalid transitions", async () => {
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await setStatus(agent, invoice._id, "paid").expect(400);
    await setStatus(agent, invoice._id, "sent").expect(200);
    const paid = await setStatus(agent, invoice._id, "paid").expect(200);
    expect(paid.body.data.paidAt).toBeTruthy();
    expect(paid.body.data.statusHistory.map((h) => h.status)).toEqual(["draft", "sent", "paid"]);
    await setStatus(agent, invoice._id, "draft").expect(400);
  });

  test("only drafts can be edited or deleted", async () => {
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await setStatus(agent, invoice._id, "sent").expect(200);
    await agent.patch(`${api}/invoices/${invoice._id}`).send({ notes: "x" }).expect(400);
    await agent.delete(`${api}/invoices/${invoice._id}`).expect(400);
  });

  test("overdue check only touches past-due sent invoices of own org", async () => {
    const a = await registerAndLogin("a@example.com");
    const b = await registerAndLogin("b@example.com");
    const past = await createInvoice(a.agent, { dueDate: "2020-01-01" });
    const future = await createInvoice(a.agent);
    const other = await createInvoice(b.agent, { dueDate: "2020-01-01" });
    await setStatus(a.agent, past._id, "sent");
    await setStatus(a.agent, future._id, "sent");
    await setStatus(b.agent, other._id, "sent");

    const res = await a.agent.post(`${api}/invoices/overdue/run`).expect(200);
    expect(res.body.data.updated).toBe(1);
    expect((await Invoice.findById(past._id)).status).toBe("overdue");
    expect((await Invoice.findById(other._id)).status).toBe("sent");
  });
});

describe("tenant isolation", () => {
  test("one org cannot read, change or export another org's data", async () => {
    const a = await registerAndLogin("a@example.com");
    const b = await registerAndLogin("b@example.com");
    const invoice = await createInvoice(b.agent);
    await a.agent.get(`${api}/invoices/${invoice._id}`).expect(404);
    await a.agent.get(`${api}/invoices/${invoice._id}/pdf`).expect(404);
    await a.agent.delete(`${api}/invoices/${invoice._id}`).expect(404);
    await a.agent.get(`${api}/clients/${invoice.client._id}`).expect(404);
    expect((await a.agent.get(`${api}/invoices`)).body.data.total).toBe(0);
  });

  test("cannot attach another org's client to an invoice", async () => {
    const a = await registerAndLogin("a@example.com");
    const b = await registerAndLogin("b@example.com");
    const own = await createInvoice(a.agent);
    const foreign = await createClient(b.agent);
    await a.agent.patch(`${api}/invoices/${own._id}`).send({ client: foreign._id }).expect(404);
    await a.agent.post(`${api}/invoices`).send(invoiceBody(foreign._id)).expect(404);
  });

  test("client update cannot change org", async () => {
    const { agent, user } = await registerAndLogin();
    const client = await createClient(agent);
    await agent.patch(`${api}/clients/${client._id}`).send({ org: "aaaaaaaaaaaaaaaaaaaaaaaa", name: "New Name" }).expect(200);
    const saved = await Client.findById(client._id);
    expect(saved.org.toString()).toBe(user.org._id);
    expect(saved.name).toBe("New Name");
  });
});

describe("list, pdf and email", () => {
  test("list includes totals and caps the limit", async () => {
    const { agent } = await registerAndLogin();
    await createInvoice(agent);
    const res = await agent.get(`${api}/invoices?limit=-1&page=abc`).expect(200);
    expect(res.body.data.invoices[0].totalAmount).toBe(1250.5);
  });

  test("search finds invoices by number and client name", async () => {
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    const total = async (query) => (await agent.get(`${api}/invoices?${query}`).expect(200)).body.data.total;
    expect(await total("search=acme")).toBe(1);
    expect(await total(`search=${invoice.invoiceNo}`)).toBe(1);
    expect(await total("search=zzz")).toBe(0);
    expect(await total("search=acme&status=paid")).toBe(0);
  });

  test("search text is not treated as a regex", async () => {
    const { agent } = await registerAndLogin();
    await createClient(agent);
    expect((await agent.get(`${api}/clients?search=(`).expect(200)).body.data.total).toBe(0);
    expect((await agent.get(`${api}/clients?search=acme`).expect(200)).body.data.total).toBe(1);
  });

  test("returns a real pdf", async () => {
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    const res = await agent.get(`${api}/invoices/${invoice._id}/pdf`).buffer(true).parse((r, cb) => {
      const chunks = [];
      r.on("data", (c) => chunks.push(c));
      r.on("end", () => cb(null, Buffer.concat(chunks)));
    });
    expect(res.headers["content-type"]).toBe("application/pdf");
    expect(res.body.subarray(0, 5).toString()).toBe("%PDF-");
  });

  test("send emails the pdf and moves draft to sent", async () => {
    const send = jest.spyOn(mailer, "send").mockResolvedValue({});
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await agent.post(`${api}/invoices/${invoice._id}/send`).expect(200);
    expect(send.mock.calls[0][0].to).toBe("billing@acme.com");
    expect((await Invoice.findById(invoice._id)).status).toBe("sent");
  });

  test("stays draft when the email fails", async () => {
    jest.spyOn(mailer, "send").mockRejectedValue(new ApiError(502, "Email could not be sent"));
    const { agent } = await registerAndLogin();
    const invoice = await createInvoice(agent);
    await agent.post(`${api}/invoices/${invoice._id}/send`).expect(502);
    expect((await Invoice.findById(invoice._id)).status).toBe("draft");
  });
});

describe("stats", () => {
  test("adds up own invoices only", async () => {
    const a = await registerAndLogin("a@example.com");
    const b = await registerAndLogin("b@example.com");
    const paid = await createInvoice(a.agent);
    const sent = await createInvoice(a.agent);
    await createInvoice(b.agent);
    await setStatus(a.agent, paid._id, "sent");
    await setStatus(a.agent, paid._id, "paid");
    await setStatus(a.agent, sent._id, "sent");

    const { data } = (await a.agent.get(`${api}/invoices/stats`).expect(200)).body;
    expect(data.totalInvoices).toBe(2);
    expect(data.outstanding).toEqual({ amount: 1250.5, count: 1 });
    expect(data.revenue).toHaveLength(6);
    expect(data.revenue.at(-1).amount).toBe(1250.5);
  });
});
