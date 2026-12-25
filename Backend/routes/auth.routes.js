import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
} from "../controllers/auth.controller.js";
import { acceptInvite } from "../controllers/team.controller.js";
import {
  validateAcceptInvite,
  validateLogin,
  validateRegister,
} from "../validators/auth.validator.js";
import { validate } from "../middleware/validate.middleware.js";
import verifyJWT from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", validateRegister, validate, registerUser);
router.post("/login", validateLogin, validate, loginUser);
router.post("/logout", verifyJWT, logoutUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/accept-invite", validateAcceptInvite, validate, acceptInvite);

export default router;
