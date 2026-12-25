import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import { errorMiddleware, notFound } from "./middleware/error.middleware.js";
import { sanitizeBody } from "./middleware/sanitize.middleware.js";
import { apiLimiter } from "./middleware/rateLimit.middleware.js";
import logger from "./utils/logger.js";
import authRoutes from "./routes/auth.routes.js";
import organizationRoutes from "./routes/organization.routes.js";
import teamRoutes from "./routes/team.routes.js";
import clientRoutes from "./routes/client.routes.js";
import invoiceRoutes from "./routes/invoice.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import billingRoutes from "./routes/billing.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";

const app = express();

// Proxy ke peeche asli client IP chahiye, warna rate limit sabpe ek saath lagegi
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 0);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(
  morgan(process.env.NODE_ENV === "production" ? "combined" : "dev", {
    skip: (req) => process.env.NODE_ENV === "test" || req.path === "/health",
    stream: { write: (line) => logger.info(line.trim()) },
  }),
);

app.get("/health", (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ status: dbUp ? "ok" : "db down" });
});

// express.json() se pehle, kyunki webhook ko raw body chahiye
app.use("/api/v1/webhooks", webhookRoutes);

app.use("/api", apiLimiter);
app.use(express.json({ limit: "200kb" }));
app.use(sanitizeBody);
app.use(cookieParser());

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organization", organizationRoutes);
app.use("/api/v1/team", teamRoutes);
app.use("/api/v1/clients", clientRoutes);
app.use("/api/v1/invoices", invoiceRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/billing", billingRoutes);
app.use("/api/v1/ai", aiRoutes);

app.use(notFound);
app.use(errorMiddleware);

export { app };
