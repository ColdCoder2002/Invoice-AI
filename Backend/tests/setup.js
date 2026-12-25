import { jest, beforeAll, afterEach, afterAll } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.NODE_ENV = "test";
process.env.ACCESS_TOKEN_SECRET = "test-access-secret";
process.env.REFRESH_TOKEN_SECRET = "test-refresh-secret";
process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook-secret";

jest.setTimeout(30_000);

let mongo;

// Har test file ka apna in-memory DB, asli database ko kabhi touch nahi karta
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}, 120_000);

afterEach(async () => {
  jest.restoreAllMocks();
  await Promise.all(Object.values(mongoose.models).map((model) => model.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});
