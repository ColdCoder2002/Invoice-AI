import Invoice from "../models/invoice.model.js"
import asyncHandler from "../utils/asyncHandler.js"
import ApiResponse from "../utils/ApiResponse.js"
import ApiError from "../utils/ApiError.js"
import Client from "../models/client.model.js"
import { buildInvoicePdf } from "../services/pdf.service.js"
import { sendInvoiceEmail } from "../services/email.service.js"
import { paymentGateway } from "../services/razorpay.service.js"
import { markOverdueInvoices } from "../jobs/overdue.job.js"
import { getInvoiceStats } from "../services/stats.service.js"
import { getPagination, toSearchRegex } from "../utils/pagination.js"
import logger from "../utils/logger.js"
import { canTransition, INVOICE_STATUSES, VALID_TRANSITIONS } from "../utils/invoiceStatus.js"

// Invoice create karo
const createInvoice = asyncHandler(async (req, res) => {
  const { client, lineItems, dueDate, notes } = req.body

  // Client is user ki org ka hai kya?
  const clientExists = await Client.findOne({
    _id: client,
    org: req.user.org._id,
    isDeleted: false
  })
  if (!clientExists) throw new ApiError(404, "Client not found in your organization")

  const invoice = await Invoice.create({
    client,
    org: req.user.org._id,
    lineItems,
    dueDate,
    notes,
    statusHistory: [{
      status: "draft",
      changedBy: req.user._id
    }]
  })

  const created = await Invoice.findById(invoice._id).populate("client", "name email")

  res.status(201).json(new ApiResponse(201, created, "Invoice created"))
})

// Saare invoices (org ke)
const getInvoices = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query)
  const { status, search } = req.query

  const filter = { org: req.user.org._id }
  if (INVOICE_STATUSES.includes(status)) filter.status = status
  if (search) {
    const regex = toSearchRegex(search)
    const clientIds = await Client.find({ org: req.user.org._id, name: regex }).distinct("_id")
    filter.$or = [{ invoiceNo: regex }, { client: { $in: clientIds } }]
  }

  const [invoices, total] = await Promise.all([
    Invoice.find(filter)
      .populate("client", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Invoice.countDocuments(filter)
  ])

  res.status(200).json(
    new ApiResponse(200, { invoices, total, page, totalPages: Math.ceil(total / limit) })
  )
})

// Ek invoice
const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    org: req.user.org._id
  }).populate("client", "name email")

  if (!invoice) throw new ApiError(404, "Invoice not found")

  res.status(200).json(new ApiResponse(200, invoice))
})

// Invoice update (sirf draft status mein)
const updateInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    org: req.user.org._id
  })

  if (!invoice) throw new ApiError(404, "Invoice not found")

  // Sirf draft invoice edit ho sakti hai
  if (invoice.status !== "draft") {
    throw new ApiError(400, "Only draft invoices can be edited")
  }

  const { lineItems, dueDate, notes, client } = req.body
  if (lineItems) invoice.lineItems = lineItems
  if (dueDate) invoice.dueDate = dueDate
  if (notes !== undefined) invoice.notes = notes
  if (client) {
    const owned = await Client.exists({ _id: client, org: req.user.org._id, isDeleted: false })
    if (!owned) throw new ApiError(404, "Client not found in your organization")
    invoice.client = client
  }

  await invoice.save()

  const updated = await Invoice.findById(invoice._id).populate("client", "name email")
  res.status(200).json(new ApiResponse(200, updated))
})

// Invoice delete (sirf draft)
const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    org: req.user.org._id
  })

  if (!invoice) throw new ApiError(404, "Invoice not found")

  if (invoice.status !== "draft") {
    throw new ApiError(400, "Only draft invoices can be deleted")
  }

  await invoice.deleteOne()

  res.status(200).json(new ApiResponse(200, null, "Invoice deleted"))
})


// Status change (state machine)
const updateInvoiceStatus = asyncHandler(async (req, res) => {
  const { status: newStatus } = req.body

  const invoice = await Invoice.findOne({
    _id: req.params.id,
    org: req.user.org._id
  })
  if (!invoice) throw new ApiError(404, "Invoice not found")

  if (!canTransition(invoice.status, newStatus)) {
    const allowed = VALID_TRANSITIONS[invoice.status].join(", ") || "none"
    throw new ApiError(400, `Cannot change status from "${invoice.status}" to "${newStatus}". Allowed: ${allowed}`)
  }

  invoice.status = newStatus
  if (newStatus === "paid") invoice.paidAt = new Date()
  invoice.statusHistory.push({ status: newStatus, changedBy: req.user._id })
  await invoice.save()

  // Purana payment link band karo, warna client dobara pay kar sakta hai
  if (invoice.paymentLinkId && ["paid", "cancelled"].includes(newStatus)) {
    try {
      await paymentGateway.cancelLink(invoice.paymentLinkId)
    } catch (error) {
      logger.error("Payment link cancel failed", { cause: error })
    }
  }

  await invoice.populate("client", "name email")
  res.status(200).json(new ApiResponse(200, invoice, `Invoice status updated to "${newStatus}"`))
})


// PDF download
const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    org: req.user.org._id
  }).populate("client")
  if (!invoice) throw new ApiError(404, "Invoice not found")

  const pdf = await buildInvoicePdf(invoice, req.user.org)
  res
    .status(200)
    .set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoice.invoiceNo}.pdf"`
    })
    .send(pdf)
})


// Client ko PDF email karo. Email fail ho to status draft hi rehta hai
const sendInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findOne({
    _id: req.params.id,
    org: req.user.org._id
  }).populate("client")
  if (!invoice) throw new ApiError(404, "Invoice not found")
  if (["paid", "cancelled"].includes(invoice.status)) {
    throw new ApiError(400, `A ${invoice.status} invoice cannot be sent`)
  }

  const isDraft = invoice.status === "draft"
  if (isDraft) invoice.status = "sent"

  const pdf = await buildInvoicePdf(invoice, req.user.org)
  await sendInvoiceEmail({ invoice, org: req.user.org, pdf })

  if (isDraft) {
    invoice.statusHistory.push({ status: "sent", changedBy: req.user._id })
    await invoice.save()
  }

  res.status(200).json(new ApiResponse(200, invoice, `Invoice sent to ${invoice.client.email}`))
})


// Cron ka manual trigger, sirf apni org ke liye
const runOverdueCheck = asyncHandler(async (req, res) => {
  const updated = await markOverdueInvoices(req.user.org._id)
  res.status(200).json(new ApiResponse(200, { updated }, `${updated} invoice(s) marked overdue`))
})


// Dashboard ke numbers
const getStats = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, await getInvoiceStats(req.user.org._id)))
})


export { getStats, runOverdueCheck, sendInvoice, downloadInvoicePdf, createInvoice, getInvoices, getInvoiceById, updateInvoice, deleteInvoice, updateInvoiceStatus }