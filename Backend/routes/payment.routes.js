import { Router } from "express";
import { createInvoicePaymentLink } from "../controllers/payment.controller.js";
import verifyJWT from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const router = Router();

router.post(
  "/invoices/:invoiceId/link",
  verifyJWT,
  authorize("owner", "member"),
  createInvoicePaymentLink,
);

export default router;
