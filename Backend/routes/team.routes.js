import { Router } from "express";
import {
  getTeam,
  inviteMember,
  cancelInvite,
  removeMember,
} from "../controllers/team.controller.js";
import { validateInvite } from "../validators/auth.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import verifyJWT from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const router = Router();

router.use(verifyJWT, authorize("owner"));

router.get("/", getTeam);
router.post("/invites", validateInvite, validate, inviteMember);
router.delete("/invites/:id", cancelInvite);
router.delete("/members/:id", removeMember);

export default router;
