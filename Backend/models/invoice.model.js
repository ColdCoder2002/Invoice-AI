import mongoose, { Schema } from "mongoose"
import { INVOICE_STATUSES } from "../utils/invoiceStatus.js"
import generateInvoiceNo from "../utils/generateInvoiceNo.js"

const lineItemSchema = new Schema({
  description: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
}, {toJSON:{virtuals:true}})

lineItemSchema.virtual("amount").get(function () {
  return this.quantity * this.price
})

const invoiceSchema = new Schema(
  {
    invoiceNo: { type: String },

    client: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true
    },

    org: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    },

    lineItems: [lineItemSchema],

    status: {
      type: String,
      enum: INVOICE_STATUSES,
      default: "draft"
    },

    dueDate: { type: Date, required: true },

    notes: { type: String, trim: true },

    paymentLinkId: { type: String },
    paymentLinkUrl: { type: String },
    paymentId: { type: String },
    paidAt: { type: Date },

    statusHistory: [
      {
        status: { type: String },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: Schema.Types.ObjectId, ref: "User" }
      }
    ]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }
  }
)

invoiceSchema.virtual("totalAmount").get(function () {
  return this.lineItems.reduce((sum, item) => sum + (item.quantity * item.price), 0)
})


invoiceSchema.pre("save", async function () {
  if (!this.invoiceNo) {
    this.invoiceNo = await generateInvoiceNo(this.org, this.constructor)
  }
})


invoiceSchema.index({ org: 1, createdAt: -1 })
invoiceSchema.index({ org: 1, status: 1 })
invoiceSchema.index({ org: 1, client: 1 })
invoiceSchema.index({ org: 1, invoiceNo: 1 }, { unique: true })

invoiceSchema.index({ paymentLinkId: 1 }, { sparse: true })

const Invoice = mongoose.model("Invoice", invoiceSchema)

export default Invoice 