import Counter from "../models/counter.model.js";

// Atomic $inc: delete ya concurrent create se number repeat nahi hota
const generateInvoiceNo = async (orgId, Invoice) => {
  const year = new Date().getFullYear();
  const key = `${orgId}:${year}`;

  if (!(await Counter.exists({ _id: key }))) {
    // Pehli baar: purane invoices ke sabse bade number se aage shuru karo
    const last = await Invoice.findOne({ org: orgId, invoiceNo: { $regex: `^INV-${year}-` } })
      .sort({ createdAt: -1 })
      .select("invoiceNo")
      .lean();
    const seed = last ? Number(last.invoiceNo.split("-")[2]) : 0;
    await Counter.updateOne({ _id: key }, { $setOnInsert: { seq: seed } }, { upsert: true });
  }

  const counter = await Counter.findByIdAndUpdate(key, { $inc: { seq: 1 } }, { returnDocument: "after" });

  return `INV-${year}-${String(counter.seq).padStart(4, "0")}`;
};

export default generateInvoiceNo;
