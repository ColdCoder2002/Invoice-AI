import Organization from "../models/organization.model.js";
import Subscription from "../models/subscription.model.js";
import { PLAN_DURATION_DAYS } from "../config/plans.js";

const DAY_MS = 24 * 60 * 60 * 1000;

// pending -> active sirf ek baar hota hai, isliye duplicate webhook se plan double extend nahi hota
export const activateSubscription = async (paymentLinkId, paymentId) => {
  const subscription = await Subscription.findOneAndUpdate(
    { paymentLinkId, status: "pending" },
    { status: "active", paymentId },
    { returnDocument: "after" },
  );
  if (!subscription) return false;

  const org = await Organization.findById(subscription.org);
  // Abhi pro hai to bache hue din ke aage jodo
  const base = Math.max(Date.now(), org.planExpiresAt?.getTime() ?? 0);
  org.plan = "pro";
  org.planExpiresAt = new Date(base + PLAN_DURATION_DAYS * DAY_MS);
  await org.save();

  subscription.periodEnd = org.planExpiresAt;
  await subscription.save();
  return true;
};
