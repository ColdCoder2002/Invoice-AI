import mongoose, { Schema } from "mongoose";

const inviteSchema = new Schema(
  {
    org: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, enum: ["member", "viewer"], required: true },
    tokenHash: { type: String, required: true, unique: true, select: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

inviteSchema.index({ org: 1, email: 1 }, { unique: true });
// Expire hone ke baad MongoDB khud delete kar deta hai
inviteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Invite = mongoose.model("Invite", inviteSchema);

export default Invite;
