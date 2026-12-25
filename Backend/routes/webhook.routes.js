import express, { Router } from "express";
import { handleRazorpayWebhook } from "../controllers/payment.controller.js";

const router = Router();

// Signature raw body pe bani hoti hai, isliye yahan express.json() nahi
router.post("/razorpay", express.raw({ type: "application/json" }), handleRazorpayWebhook);

export default router;
