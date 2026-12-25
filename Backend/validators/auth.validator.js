import { body } from "express-validator";

const nameRule = body("name")
  .notEmpty()
  .withMessage("Name is required")
  .isLength({ min: 3 })
  .withMessage("Name must be at least 3 characters")
  .matches(/^[A-Za-z\s]+$/)
  .withMessage("Name must not contain numbers or special characters");

const passwordRule = body("password")
  .notEmpty()
  .withMessage("Password is required")
  .isLength({ min: 8, max: 72 })
  .withMessage("Password must be 8 to 72 characters")
  .bail()
  .matches(/^[A-Z]/)
  .withMessage("Password must start with a capital letter")
  .matches(/(?:.*[0-9]){3,}/)
  .withMessage("Password must contain at least 3 numbers")
  .matches(/(?:.*[A-Za-z]){4,}/)
  .withMessage("Password must contain at least 4 letters")
  .matches(/[@$&]/)
  .withMessage(
    "Password must contain at least one special character (@, $, &)",
  );

export const validateRegister = [
  nameRule,
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),
  passwordRule,
];

export const validateAcceptInvite = [
  body("token").isHexadecimal().isLength({ min: 64, max: 64 }).withMessage("Invalid invite link"),
  nameRule,
  passwordRule,
];

export const validateInvite = [
  body("email").trim().isEmail().withMessage("Please provide a valid email").normalizeEmail(),
  body("role").isIn(["member", "viewer"]).withMessage("Role must be member or viewer"),
];

export const validateLogin = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format")
    .normalizeEmail(),

  body("password").notEmpty().withMessage("Password is required"),
];
