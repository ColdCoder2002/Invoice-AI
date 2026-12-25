export const PLANS = {
  free: { name: "Free", price: 0, invoicesPerMonth: 10, ai: false },
  pro: { name: "Pro", price: 499, invoicesPerMonth: Infinity, ai: true },
};

export const PLAN_DURATION_DAYS = 30;

// Expire ho chuka pro plan free maana jaata hai
export const getActivePlan = (org) => {
  const expired = org.planExpiresAt && org.planExpiresAt < new Date();
  return org.plan === "pro" && !expired ? "pro" : "free";
};
