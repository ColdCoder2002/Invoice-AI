import { Router } from "express";
import { body } from "express-validator";
import { generateReminder, generateSummary } from "../controllers/ai.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { requireAiAccess } from "../middleware/plan.middleware.js";
import { aiLimiter } from "../middleware/rateLimit.middleware.js";
import verifyJWT from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const router = Router();

router.use(verifyJWT, authorize("owner", "member"), requireAiAccess, aiLimiter);

router.post(
  "/invoices/:invoiceId/reminder",
  body("tone").optional().isIn(["friendly", "firm", "urgent"]).withMessage("Invalid tone"),
  validate,
  generateReminder,
);
router.post("/invoices/:invoiceId/summary", generateSummary);

export default router;
