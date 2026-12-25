import { describe, expect, test } from "@jest/globals";
import request from "supertest";
import { app } from "../app.js";
import { User } from "../models/user.model.js";
import { api, PASSWORD, registerAndLogin } from "./helpers.js";

const cookieValue = (res, name) =>
  res.headers["set-cookie"].find((c) => c.startsWith(`${name}=`)).split(";")[0].slice(name.length + 1);

describe("register", () => {
  const body = { name: "Asha Rao", email: "asha@example.com", password: PASSWORD };

  test("creates user with an organization and never returns secrets", async () => {
    const res = await request(app).post(`${api}/auth/register`).send(body).expect(201);
    expect(res.body.data.org.name).toBe("Asha Rao's Organization");
    expect(res.body.data.password).toBeUndefined();
    expect(res.body.data.refreshToken).toBeUndefined();
  });

  test("rejects duplicate email", async () => {
    await request(app).post(`${api}/auth/register`).send(body).expect(201);
    await request(app).post(`${api}/auth/register`).send(body).expect(409);
  });

  test("rejects weak password", async () => {
    await request(app).post(`${api}/auth/register`).send({ ...body, password: "abc" }).expect(400);
  });

  test("ignores role sent by the user", async () => {
    await request(app).post(`${api}/auth/register`).send({ ...body, role: "viewer" }).expect(201);
    expect((await User.findOne({ email: body.email })).role).toBe("owner");
  });
});

describe("login", () => {
  test("gives the same error for wrong password and unknown email", async () => {
    await registerAndLogin();
    const wrong = await request(app).post(`${api}/auth/login`).send({ email: "owner@example.com", password: "Wrong@123" }).expect(401);
    const unknown = await request(app).post(`${api}/auth/login`).send({ email: "nobody@example.com", password: "Wrong@123" }).expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  test("blocks query operators in the body", async () => {
    await registerAndLogin();
    await request(app).post(`${api}/auth/login`).send({ email: { $gt: "" }, password: { $gt: "" } }).expect(400);
  });

  test("sets httpOnly strict cookies", async () => {
    await registerAndLogin();
    const res = await request(app).post(`${api}/auth/login`).send({ email: "owner@example.com", password: PASSWORD });
    for (const cookie of res.headers["set-cookie"]) {
      expect(cookie).toMatch(/HttpOnly/);
      expect(cookie).toMatch(/SameSite=Strict/);
    }
  });
});

describe("session", () => {
  test("protected route needs a token", async () => {
    await request(app).get(`${api}/clients`).expect(401);
    await request(app).get(`${api}/clients`).set("Authorization", "Bearer junk").expect(401);
  });

  test("refresh rotates the token and the old one stops working", async () => {
    await registerAndLogin();
    const login = await request(app).post(`${api}/auth/login`).send({ email: "owner@example.com", password: PASSWORD });
    const oldToken = cookieValue(login, "refreshToken");

    const refreshed = await request(app).post(`${api}/auth/refresh-token`).set("Cookie", `refreshToken=${oldToken}`).expect(200);
    const access = cookieValue(refreshed, "accessToken");
    await request(app).get(`${api}/auth/me`).set("Cookie", `accessToken=${access}`).expect(200);

    await request(app).post(`${api}/auth/refresh-token`).set("Cookie", `refreshToken=${oldToken}`).expect(401);
  });

  test("logout revokes the refresh token", async () => {
    await registerAndLogin();
    const login = await request(app).post(`${api}/auth/login`).send({ email: "owner@example.com", password: PASSWORD });
    const cookies = ["accessToken", "refreshToken"].map((n) => `${n}=${cookieValue(login, n)}`).join("; ");
    await request(app).post(`${api}/auth/logout`).set("Cookie", cookies).expect(200);
    await request(app).post(`${api}/auth/refresh-token`).set("Cookie", cookies).expect(401);
  });
});
