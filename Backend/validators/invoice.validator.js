import { body } from "express-validator";
import { INVOICE_STATUSES } from "../utils/invoiceStatus.js";

const lineItemRules = [
  body("lineItems.*.description")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Line item description is required")
    .isLength({ max: 500 })
    .withMessage("Line item description is too long"),
  body("lineItems.*.quantity")
    .isFloat({ min: 1, max: 1000000 })
    .withMessage("Quantity must be at least 1")
    .toFloat(),
  body("lineItems.*.price")
    .isFloat({ min: 0, max: 1000000000 })
    .withMessage("Price must be 0 or more")
    .toFloat(),
];

const dueDateRule = body("dueDate").isISO8601().withMessage("Valid due date is required");
const notesRule = body("notes")
  .optional()
  .isString()
  .isLength({ max: 2000 })
  .withMessage("Notes are too long");

export const validateCreateInvoice = [
  body("client").isMongoId().withMessage("Valid client is required"),
  body("lineItems")
    .isArray({ min: 1, max: 100 })
    .withMessage("Add at least one line item"),
  ...lineItemRules,
  dueDateRule,
  notesRule,
];

export const validateUpdateInvoice = [
  body("client").optional().isMongoId().withMessage("Valid client is required"),
  body("lineItems")
    .optional()
    .isArray({ min: 1, max: 100 })
    .withMessage("Add at least one line item"),
  ...lineItemRules,
  dueDateRule.optional(),
  notesRule,
];

export const validateStatus = [
  body("status").isIn(INVOICE_STATUSES).withMessage("Invalid status"),
];
