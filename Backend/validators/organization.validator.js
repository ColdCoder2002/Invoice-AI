import { body } from "express-validator";

export const validateUpdateOrganization = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Organization name must be 2 to 100 characters"),
  body("email").optional({ checkFalsy: true }).trim().isEmail().withMessage("Invalid email format"),
  body("gstin")
    .optional({ checkFalsy: true })
    .trim()
    .toUpperCase()
    .matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/)
    .withMessage("Invalid GSTIN format"),
  body("address.pincode")
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage("Pincode must be a valid 6-digit number"),
];
