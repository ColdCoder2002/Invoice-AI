import "dotenv/config";
import mongoose from "mongoose";
import { validateEnv } from "./config/validateEnv.js";
import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { startOverdueJob } from "./jobs/overdue.job.js";
import logger from "./utils/logger.js";

validateEnv();

const PORT = process.env.PORT || 5000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

await connectDB();
const overdueJob = startOverdueJob();
const server = app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));

// Naye requests band, chalu wale poore, phir DB band
const gracefulShutdown = (signal) => {
  logger.info(`${signal} received, closing gracefully`);
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  overdueJob.stop();
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled rejection", { reason: String(reason) });
});
