import { Router } from "express";
import { getOrganization, updateOrganization } from "../controllers/organization.controller.js";
import { validateUpdateOrganization } from "../validators/organization.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import verifyJWT from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const router = Router();

router.use(verifyJWT);

router.get("/", getOrganization);
router.patch("/", authorize("owner"), validateUpdateOrganization, validate, updateOrganization);

export default router;
