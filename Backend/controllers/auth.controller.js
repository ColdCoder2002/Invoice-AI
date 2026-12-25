import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import hashToken from "../utils/hashToken.js";
import Organization from "../models/organization.model.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

const DAY_MS = 24 * 60 * 60 * 1000;
// Cookie token se zyada time rehti hai, asli expiry JWT check karta hai
const sessionCookie = { ...cookieOptions, maxAge: 30 * DAY_MS };

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existUser = await User.findOne({ email });
  if (existUser) throw new ApiError(409, "Email already registered!");

  // org pehle banao, warna beech mein fail hone par bina org wala user reh jaata hai
  const user = new User({ name, email, password });
  const org = await Organization.create({ name: `${name}'s Organization`, owner: user._id });
  user.org = org._id;
  try {
    await user.save();
  } catch (error) {
    await Organization.deleteOne({ _id: org._id });
    throw error;
  }

  const createdUser = await User.findById(user._id).populate("org");

  res.status(201).json(new ApiResponse(201, createdUser, "User Registered!"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  // Dono case mein same message, taaki pata na chale ki email registered hai
  if (!user || !(await user.isPasswordCorrect(password))) throw new ApiError(401, "Invalid credentials");

  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  user.refreshToken = hashToken(refreshToken);
  await user.save();

  const loggedInUser = await User.findById(user._id).populate("org");

  res
    .status(200)
    .cookie("accessToken", accessToken, sessionCookie)
    .cookie("refreshToken", refreshToken, sessionCookie)
    .json(new ApiResponse(200, loggedInUser, "Login successful"));
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });

  res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new ApiResponse(200, null, "Logout Successful"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Unauthorized - no refresh token");
  }

  let decoded;
  try {
    decoded = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Refresh Token expired, please login again");
    }
    throw new ApiError(401, "Invalid refresh token");
  }

  const user = await User.findById(decoded._id).select("+refreshToken");
  if (!user) throw new ApiError(401, "User not found");

  if (hashToken(incomingRefreshToken) !== user.refreshToken) {
    throw new ApiError(401, "Refresh token mismatch - please login again");
  }

  const newAccessToken = user.generateAccessToken();
  const newRefreshToken = user.generateRefreshToken();

  user.refreshToken = hashToken(newRefreshToken);
  await user.save();

  res
    .status(200)
    .cookie("accessToken", newAccessToken, sessionCookie)
    .cookie("refreshToken", newRefreshToken, sessionCookie)
    .json(new ApiResponse(200, null, "Access token refreshed successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user));
});

export { getCurrentUser, registerUser, loginUser, logoutUser, refreshAccessToken };
