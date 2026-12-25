import crypto from "node:crypto";
import { getRazorpay, isRazorpayConfigured } from "../config/razorpay.js";
import ApiError from "../utils/ApiError.js";

export const paymentGateway = {
  async createLink({ amount, description, referenceId, customer, notes }) {
    if (!isRazorpayConfigured()) throw new ApiError(503, "Payments are not configured");
    try {
      return await getRazorpay().paymentLink.create({
        amount: Math.round(amount * 100), // rupees -> paise
        currency: "INR",
        description,
        reference_id: referenceId,
        customer,
        notes,
      });
    } catch (error) {
      throw new ApiError(502, "Payment link could not be created", { cause: error });
    }
  },

  async cancelLink(id) {
    if (!isRazorpayConfigured()) return;
    await getRazorpay().paymentLink.cancel(id);
  },
};

// rawBody Buffer hona chahiye, parsed JSON se signature match nahi karega
export const isValidWebhookSignature = (rawBody, signature) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !Buffer.isBuffer(rawBody) || typeof signature !== "string") return false;

  const expected = Buffer.from(crypto.createHmac("sha256", secret).update(rawBody).digest("hex"));
  const received = Buffer.from(signature);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
};
