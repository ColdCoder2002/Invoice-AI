import { Router } from "express"
import {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  updateInvoiceStatus,
  downloadInvoicePdf,
  sendInvoice,
  runOverdueCheck,
  getStats
} from "../controllers/invoice.controller.js"
import  verifyJWT  from "../middleware/auth.middleware.js"
import  authorize  from "../middleware/authorize.middleware.js"

import { validate } from "../middleware/validate.middleware.js"
import {
  validateCreateInvoice,
  validateUpdateInvoice,
  validateStatus
} from "../validators/invoice.validator.js"
import { checkInvoiceLimit } from "../middleware/plan.middleware.js"

const router = Router()

router.get("/", verifyJWT, authorize("owner", "member", "viewer"), getInvoices)
// /:id se pehle hona zaroori hai, warna "stats" ko id samajh lega
router.get("/stats", verifyJWT, authorize("owner", "member", "viewer"), getStats)
router.get("/:id", verifyJWT, authorize("owner", "member", "viewer"), getInvoiceById)
router.post("/", verifyJWT, authorize("owner", "member"), validateCreateInvoice, validate, checkInvoiceLimit, createInvoice)
router.patch("/:id", verifyJWT, authorize("owner", "member"), validateUpdateInvoice, validate, updateInvoice)
router.delete("/:id", verifyJWT, authorize("owner"), deleteInvoice)
router.patch("/:id/status", verifyJWT, authorize("owner", "member"), validateStatus, validate, updateInvoiceStatus)

router.get("/:id/pdf", verifyJWT, authorize("owner", "member", "viewer"), downloadInvoicePdf)
router.post("/:id/send", verifyJWT, authorize("owner", "member"), sendInvoice)
router.post("/overdue/run", verifyJWT, authorize("owner"), runOverdueCheck)

export default router
