import Subscription from "../models/subscription.model.js";
import { PLANS, getActivePlan } from "../config/plans.js";
import { countInvoicesThisMonth } from "../middleware/plan.middleware.js";
import { paymentGateway } from "../services/razorpay.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

const LINK_REUSE_MS = 24 * 60 * 60 * 1000;

const getBilling = asyncHandler(async (req, res) => {
  const { org } = req.user;
  const plan = getActivePlan(org);
  const limit = PLANS[plan].invoicesPerMonth;

  res.status(200).json(
    new ApiResponse(200, {
      plan,
      planExpiresAt: plan === "pro" ? org.planExpiresAt : null,
      invoicesUsed: await countInvoicesThisMonth(org._id),
      invoiceLimit: limit === Infinity ? null : limit,
      proPrice: PLANS.pro.price,
    }),
  );
});

const upgradePlan = asyncHandler(async (req, res) => {
  const { org } = req.user;

  // Haal hi ka unpaid link hai to naya mat banao
  const pending = await Subscription.findOne({
    org: org._id,
    status: "pending",
    paymentLinkUrl: { $exists: true },
    createdAt: { $gt: new Date(Date.now() - LINK_REUSE_MS) },
  });
  if (pending) {
    return res.status(200).json(new ApiResponse(200, { url: pending.paymentLinkUrl }));
  }

  const subscription = new Subscription({ org: org._id, amount: PLANS.pro.price });
  const link = await paymentGateway.createLink({
    amount: subscription.amount,
    description: "InvoiceFlow Pro - 30 days",
    referenceId: subscription._id.toString(),
    customer: { name: req.user.name, email: req.user.email },
    notes: { type: "subscription", orgId: org._id.toString() },
  });
  subscription.paymentLinkId = link.id;
  subscription.paymentLinkUrl = link.short_url;
  await subscription.save();

  res.status(201).json(new ApiResponse(201, { url: link.short_url }));
});

export { getBilling, upgradePlan };
