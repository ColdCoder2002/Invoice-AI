import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { getPagination, toSearchRegex } from "../utils/pagination.js";
import Client from "../models/client.model.js";

// Sirf yahi fields client se accept hote hain (org, isDeleted jaise fields nahi)
const pickClientFields = (body = {}) => {
  const allowed = ["name", "email", "phone", "gstin", "contactPerson", "address"];
  return Object.fromEntries(
    allowed.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]),
  );
};

const getClients = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { search } = req.query;

  const filter = { org: req.user.org._id, isDeleted: false };
  if (search) {
    const regex = toSearchRegex(search);
    filter.$or = [{ name: regex }, { email: regex }, { gstin: regex }];
  }

  const [clients, total] = await Promise.all([
    Client.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Client.countDocuments(filter),
  ]);

  res
    .status(200)
    .json(new ApiResponse(200, { clients, total, page, totalPages: Math.ceil(total / limit) }));
});

const getClientById = asyncHandler(async (req, res) => {
  const client = await Client.findOne({ _id: req.params.id, org: req.user.org._id, isDeleted: false });
  if (!client) throw new ApiError(404, "Client not found");
  res.status(200).json(new ApiResponse(200, client));
});

const createClient = asyncHandler(async (req, res) => {
  const client = await Client.create({ ...pickClientFields(req.body), org: req.user.org._id });
  res.status(201).json(new ApiResponse(201, client));
});

const updateClient = asyncHandler(async (req, res) => {
  const client = await Client.findOneAndUpdate({ _id: req.params.id, org: req.user.org._id, isDeleted: false }, pickClientFields(req.body), {
    returnDocument: "after", //updated document return karo, purana nahi.
    runValidators: true, //schema rules dobara check kro update pe bhi
  });
  if (!client) throw new ApiError(404, "Client not found");
  res.status(200).json(new ApiResponse(200, client));
});

const deleteClient = asyncHandler(async (req, res) => {
  const client = await Client.findOneAndUpdate(
    { _id: req.params.id, org: req.user.org._id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { returnDocument: "after" }
  );
  if (!client) throw new ApiError(404, "Client not found");
  res.status(200).json(new ApiResponse(200, client, "Client deleted successfully"));
});

export { getClients, getClientById, createClient, updateClient, deleteClient };
