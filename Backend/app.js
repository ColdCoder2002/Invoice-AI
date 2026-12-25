import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "./middleware/error.middleware.js";
import clientRoutes from "./routes/client.routes.js";
import authRoutes from "./routes/auth.routes.js";
import organizationRoutes from "./routes/organization.routes.js";
import teamRoutes from "./routes/team.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import webhookRoutes from "./routes/webhook.routes.js";
import billingRoutes from "./routes/billing.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import invoiceRouter from "./routes/invoice.routes.js";

const app = express();

// express.json() se pehle, kyunki webhook ko raw body chahiye
app.use("/api/v1/webhooks", webhookRoutes);

app.use(express.json());
app.use(cors());
app.use(cookieParser());

app.use("/api/v1/clients", clientRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/organization", organizationRoutes);
app.use("/api/v1/team", teamRoutes);
app.use("/api/v1/invoices", invoiceRouter);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/billing", billingRoutes);
app.use("/api/v1/ai", aiRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(errorMiddleware);

export { app };
