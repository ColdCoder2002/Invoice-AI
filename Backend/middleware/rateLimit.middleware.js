import { rateLimit } from "express-rate-limit";

const createLimiter = (options) =>
  rateLimit({
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: () => process.env.NODE_ENV === "test",
    handler: (req, res) =>
      res.status(429).json({ success: false, message: "Too many requests, please try again later" }),
    ...options,
  });

// verifyJWT ke baad lagta hai, isliye limit IP pe nahi org pe hai
export const aiLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  keyGenerator: (req) => req.user.org._id.toString(),
});

export const apiLimiter = createLimiter({ windowMs: 15 * 60 * 1000, limit: 600 });

// Brute force rokne ke liye: sirf failed attempts ginte hain
export const authLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});
