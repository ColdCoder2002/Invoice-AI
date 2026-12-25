import Organization from "../models/organization.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

const getOrganization = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, req.user.org));
});

// Ye details invoice PDF ke header mein dikhti hain
const updateOrganization = asyncHandler(async (req, res) => {
  const updates = {};
  for (const field of ["name", "email", "gstin", "address"]) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const org = await Organization.findByIdAndUpdate(req.user.org._id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  res.status(200).json(new ApiResponse(200, org, "Organization updated"));
});

export { getOrganization, updateOrganization };
