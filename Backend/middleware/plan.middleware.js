import Invoice from "../models/invoice.model.js";
import { PLANS, getActivePlan } from "../config/plans.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

export const countInvoicesThisMonth = (orgId) => {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return Invoice.countDocuments({ org: orgId, createdAt: { $gte: monthStart } });
};

export const checkInvoiceLimit = asyncHandler(async (req, res, next) => {
  const { invoicesPerMonth } = PLANS[getActivePlan(req.user.org)];
  if (invoicesPerMonth !== Infinity) {
    const used = await countInvoicesThisMonth(req.user.org._id);
    if (used >= invoicesPerMonth) {
      throw new ApiError(403, `Free plan allows ${invoicesPerMonth} invoices per month. Upgrade to Pro`);
    }
  }
  next();
});

export const requireAiAccess = (req, res, next) => {
  if (!PLANS[getActivePlan(req.user.org)].ai) {
    throw new ApiError(403, "This feature is available on the Pro plan");
  }
  next();
};
