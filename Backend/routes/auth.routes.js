import { Router } from "express";
import {
  getCurrentUser,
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
import { authLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

router.post("/register", authLimiter, validateRegister, validate, registerUser);
router.post("/login", authLimiter, validateLogin, validate, loginUser);
router.get("/me", verifyJWT, getCurrentUser);
router.post("/logout", verifyJWT, logoutUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/accept-invite", authLimiter, validateAcceptInvite, validate, acceptInvite);

export default router;
