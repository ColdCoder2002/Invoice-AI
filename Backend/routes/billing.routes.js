import { Router } from "express";
import { getBilling, upgradePlan } from "../controllers/billing.controller.js";
import verifyJWT from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const router = Router();

router.use(verifyJWT);

router.get("/", getBilling);
router.post("/upgrade", authorize("owner"), upgradePlan);

export default router;
