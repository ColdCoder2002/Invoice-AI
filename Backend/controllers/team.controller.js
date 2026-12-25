import crypto from "node:crypto";
import Invite from "../models/invite.model.js";
import Organization from "../models/organization.model.js";
import { User } from "../models/user.model.js";
import { sendInviteEmail } from "../services/email.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import hashToken from "../utils/hashToken.js";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const getTeam = asyncHandler(async (req, res) => {
  const org = req.user.org._id;
  const [members, invites] = await Promise.all([
    User.find({ org }).select("name email role createdAt").sort({ createdAt: 1 }).lean(),
    Invite.find({ org, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 }).lean(),
  ]);
  res.status(200).json(new ApiResponse(200, { members, invites }));
});

const inviteMember = asyncHandler(async (req, res) => {
  const { email, role } = req.body;
  if (await User.exists({ email })) throw new ApiError(409, "This email already has an account");

  const token = crypto.randomBytes(32).toString("hex");
  await Invite.findOneAndUpdate(
    { org: req.user.org._id, email },
    { role, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + INVITE_TTL_MS) },
    { upsert: true, runValidators: true },
  );

  const inviteUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/invite/${token}`;

  // Email fail ho to bhi link owner ko milta hai, wo khud share kar sakta hai
  let emailSent = true;
  try {
    await sendInviteEmail({ to: email, orgName: req.user.org.name, role, inviteUrl });
  } catch {
    emailSent = false;
  }

  const message = emailSent ? "Invite sent" : "Invite created, share the link manually";
  res.status(201).json(new ApiResponse(201, { inviteUrl, emailSent }, message));
});

const cancelInvite = asyncHandler(async (req, res) => {
  const invite = await Invite.findOneAndDelete({ _id: req.params.id, org: req.user.org._id });
  if (!invite) throw new ApiError(404, "Invite not found");
  res.status(200).json(new ApiResponse(200, null, "Invite cancelled"));
});

const acceptInvite = asyncHandler(async (req, res) => {
  const { token, name, password } = req.body;

  // Delete + read ek saath, taaki ek token do baar use na ho
  const invite = await Invite.findOneAndDelete({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  });
  if (!invite) throw new ApiError(400, "Invite is invalid or has expired");

  const user = await User.create({
    name,
    email: invite.email,
    password,
    role: invite.role,
    org: invite.org,
  });
  await Organization.updateOne(
    { _id: invite.org },
    { $push: { members: { user: user._id, role: invite.role } } },
  );

  res.status(201).json(new ApiResponse(201, { email: user.email }, "Account created, please login"));
});

const removeMember = asyncHandler(async (req, res) => {
  const member = await User.findOneAndDelete({
    _id: req.params.id,
    org: req.user.org._id,
    role: { $ne: "owner" },
  });
  if (!member) throw new ApiError(404, "Member not found");
  await Organization.updateOne(
    { _id: req.user.org._id },
    { $pull: { members: { user: member._id } } },
  );
  res.status(200).json(new ApiResponse(200, null, "Member removed"));
});

export { getTeam, inviteMember, cancelInvite, acceptInvite, removeMember };
