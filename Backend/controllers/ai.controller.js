import Invoice from "../models/invoice.model.js";
import { ai } from "../services/ai.service.js";
import { paymentReminderPrompt, invoiceSummaryPrompt } from "../prompts/index.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { PAYABLE_STATUSES } from "../utils/invoiceStatus.js";

const findInvoice = async (req) => {
  const invoice = await Invoice.findOne({
    _id: req.params.invoiceId,
    org: req.user.org._id,
  }).populate("client");
  if (!invoice) throw new ApiError(404, "Invoice not found");
  return invoice;
};

const generateReminder = asyncHandler(async (req, res) => {
  const invoice = await findInvoice(req);
  if (!PAYABLE_STATUSES.includes(invoice.status)) {
    throw new ApiError(400, `Reminder is not needed for a ${invoice.status} invoice`);
  }
  const tone = req.body?.tone || "friendly";
  const reminder = await ai.generate(paymentReminderPrompt, { invoice, org: req.user.org, tone });
  res.status(200).json(new ApiResponse(200, reminder));
});

const generateSummary = asyncHandler(async (req, res) => {
  const invoice = await findInvoice(req);
  const summary = await ai.generate(invoiceSummaryPrompt, { invoice });
  res.status(200).json(new ApiResponse(200, summary));
});

export { generateReminder, generateSummary };
