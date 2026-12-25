import Invoice from "../models/invoice.model.js";
import { paymentGateway, isValidWebhookSignature } from "../services/razorpay.service.js";
import { activateSubscription } from "../services/subscription.service.js";
import logger from "../utils/logger.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { PAYABLE_STATUSES } from "../utils/invoiceStatus.js";

const createInvoicePaymentLink = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.invoiceId,
    org: req.user.org._id,
  }).populate("client");
  if (!invoice) throw new ApiError(404, "Invoice not found");
  if (!PAYABLE_STATUSES.includes(invoice.status)) {
    throw new ApiError(400, `Payment link is not available for a ${invoice.status} invoice`);
  }
  if (invoice.totalAmount < 1) throw new ApiError(400, "Invoice total must be at least ₹1");

  // Link pehle se bana hai to wahi wapas do
  if (!invoice.paymentLinkUrl) {
    const link = await paymentGateway.createLink({
      amount: invoice.totalAmount,
      description: `Invoice ${invoice.invoiceNo}`,
      referenceId: invoice._id.toString(),
      customer: {
        name: invoice.client.name,
        email: invoice.client.email,
        contact: invoice.client.phone || undefined,
      },
      notes: { type: "invoice", invoiceId: invoice._id.toString() },
    });
    invoice.paymentLinkId = link.id;
    invoice.paymentLinkUrl = link.short_url;
    await invoice.save();
  }

  res.status(200).json(new ApiResponse(200, { url: invoice.paymentLinkUrl }));
});

// Razorpay same event dobara bhej sakta hai. Status filter ki wajah se
// doosri baar kuch update nahi hota (idempotent)
const markInvoicePaid = (paymentLinkId, paymentId) =>
  Invoice.updateOne(
    { paymentLinkId, status: { $in: PAYABLE_STATUSES } },
    {
      $set: { status: "paid", paidAt: new Date(), paymentId },
      $push: { statusHistory: { status: "paid", changedAt: new Date() } },
    },
  );

const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  if (!isValidWebhookSignature(req.body, req.headers["x-razorpay-signature"])) {
    throw new ApiError(400, "Invalid signature");
  }

  const { event, payload } = JSON.parse(req.body.toString("utf8"));
  if (event === "payment_link.paid") {
    const link = payload.payment_link.entity;
    const paymentId = payload.payment?.entity?.id;
    if (link.notes?.type === "subscription") {
      await activateSubscription(link.id, paymentId);
    } else {
      const { modifiedCount } = await markInvoicePaid(link.id, paymentId);
      if (!modifiedCount) logger.warn(`Payment ${paymentId} did not update any invoice (link ${link.id})`);
    }
  }

  res.status(200).json({ received: true });
});

export { createInvoicePaymentLink, handleRazorpayWebhook };
