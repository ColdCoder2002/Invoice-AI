import request from "supertest";
import { app } from "../app.js";

export const PASSWORD = "Secret@123";
export const api = "/api/v1";

export const registerAndLogin = async (email = "owner@example.com") => {
  const agent = request.agent(app);
  await agent.post(`${api}/auth/register`).send({ name: "Test Owner", email, password: PASSWORD }).expect(201);
  const res = await agent.post(`${api}/auth/login`).send({ email, password: PASSWORD }).expect(200);
  return { agent, user: res.body.data };
};

export const createClient = async (agent, overrides = {}) => {
  const res = await agent
    .post(`${api}/clients`)
    .send({ name: "Acme Ltd", email: "billing@acme.com", ...overrides })
    .expect(201);
  return res.body.data;
};

export const invoiceBody = (client, overrides = {}) => ({
  client,
  lineItems: [
    { description: "Design", quantity: 2, price: 500 },
    { description: "Hosting", quantity: 1, price: 250.5 },
  ],
  dueDate: "2099-01-31",
  ...overrides,
});

export const createInvoice = async (agent, overrides = {}) => {
  const client = await createClient(agent);
  const res = await agent.post(`${api}/invoices`).send(invoiceBody(client._id, overrides)).expect(201);
  return res.body.data;
};

export const setStatus = (agent, id, status) =>
  agent.patch(`${api}/invoices/${id}/status`).send({ status });
