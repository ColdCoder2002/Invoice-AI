import mongoose, { Schema } from "mongoose";

const subscriptionSchema = new Schema(
  {
    org: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    plan: { type: String, enum: ["pro"], default: "pro" },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["pending", "active"], default: "pending" },
    paymentLinkId: { type: String },
    paymentLinkUrl: { type: String },
    paymentId: { type: String },
    periodEnd: { type: Date },
  },
  { timestamps: true },
);

subscriptionSchema.index({ org: 1, status: 1 });
subscriptionSchema.index({ paymentLinkId: 1 }, { sparse: true });

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
