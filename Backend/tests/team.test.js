import { describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import { app } from "../app.js";
import { mailer } from "../services/email.service.js";
import { api, createInvoice, PASSWORD, registerAndLogin } from "./helpers.js";

const join = async (owner, email, role) => {
  jest.spyOn(mailer, "send").mockResolvedValue({});
  const res = await owner.post(`${api}/team/invites`).send({ email, role }).expect(201);
  const token = res.body.data.inviteUrl.split("/").pop();
  const accept = () =>
    request(app).post(`${api}/auth/accept-invite`).send({ token, name: "New Member", password: PASSWORD });
  await accept().expect(201);
  await accept().expect(400); // token single-use hai
  const agent = request.agent(app);
  await agent.post(`${api}/auth/login`).send({ email, password: PASSWORD }).expect(200);
  return agent;
};

describe("team", () => {
  test("viewer can read but not write", async () => {
    const { agent: owner } = await registerAndLogin();
    const invoice = await createInvoice(owner);
    const viewer = await join(owner, "viewer@example.com", "viewer");
    await viewer.get(`${api}/invoices/${invoice._id}`).expect(200);
    await viewer.post(`${api}/clients`).send({ name: "Nope", email: "n@example.com" }).expect(403);
    await viewer.get(`${api}/team`).expect(403);
  });

  test("member can write but not manage the team or delete", async () => {
    const { agent: owner } = await registerAndLogin();
    const invoice = await createInvoice(owner);
    const member = await join(owner, "member@example.com", "member");
    await member.post(`${api}/clients`).send({ name: "Okay", email: "ok@example.com" }).expect(201);
    await member.delete(`${api}/invoices/${invoice._id}`).expect(403);
    await member.post(`${api}/team/invites`).send({ email: "x@example.com", role: "viewer" }).expect(403);
  });

  test("removed member loses access immediately, owner cannot be removed", async () => {
    const { agent: owner, user } = await registerAndLogin();
    const member = await join(owner, "member@example.com", "member");
    const team = (await owner.get(`${api}/team`)).body.data;
    const row = team.members.find((m) => m.role === "member");
    await owner.delete(`${api}/team/members/${row._id}`).expect(200);
    await member.get(`${api}/clients`).expect(401);
    await owner.delete(`${api}/team/members/${user._id}`).expect(404);
  });

  test("invite works through a shareable link when email is down", async () => {
    jest.spyOn(mailer, "send").mockRejectedValue(new Error("smtp down"));
    const { agent } = await registerAndLogin();
    const res = await agent.post(`${api}/team/invites`).send({ email: "a@example.com", role: "member" }).expect(201);
    expect(res.body.data.emailSent).toBe(false);
    expect(res.body.data.inviteUrl).toContain("/invite/");
  });

  test("owner role cannot be given through an invite", async () => {
    const { agent } = await registerAndLogin();
    await agent.post(`${api}/team/invites`).send({ email: "a@example.com", role: "owner" }).expect(400);
  });
});
