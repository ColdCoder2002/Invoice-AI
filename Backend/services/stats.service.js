import Invoice from "../models/invoice.model.js";
import { PAYABLE_STATUSES } from "../utils/invoiceStatus.js";

const TIMEZONE = "Asia/Kolkata";
const MONTHS = 6;

// "2026-07" jaisi keys, purane se naye order mein
const lastMonths = () => {
  const [year, month] = new Date().toLocaleDateString("en-CA", { timeZone: TIMEZONE }).split("-").map(Number);
  return Array.from({ length: MONTHS }, (_, i) =>
    new Date(Date.UTC(year, month - MONTHS + i, 1)).toISOString().slice(0, 7),
  );
};

const invoiceTotal = {
  $sum: { $map: { input: "$lineItems", in: { $multiply: ["$$this.quantity", "$$this.price"] } } },
};

export const getInvoiceStats = async (orgId) => {
  const months = lastMonths();

  const [result] = await Invoice.aggregate([
    { $match: { org: orgId } },
    { $project: { status: 1, total: invoiceTotal, paidOn: { $ifNull: ["$paidAt", "$updatedAt"] } } },
    {
      $facet: {
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 }, amount: { $sum: "$total" } } }],
        byMonth: [
          { $match: { status: "paid", paidOn: { $gte: new Date(`${months[0]}-01T00:00:00+05:30`) } } },
          {
            $group: {
              _id: { $dateToString: { date: "$paidOn", format: "%Y-%m", timezone: TIMEZONE } },
              amount: { $sum: "$total" },
            },
          },
        ],
      },
    },
  ]);

  const status = Object.fromEntries(
    result.byStatus.map(({ _id, count, amount }) => [_id, { count, amount }]),
  );
  const month = Object.fromEntries(result.byMonth.map(({ _id, amount }) => [_id, amount]));
  const sumOf = (field, statuses) => statuses.reduce((sum, key) => sum + (status[key]?.[field] ?? 0), 0);

  return {
    totalInvoices: result.byStatus.reduce((sum, { count }) => sum + count, 0),
    outstanding: { amount: sumOf("amount", PAYABLE_STATUSES), count: sumOf("count", PAYABLE_STATUSES) },
    overdue: status.overdue ?? { amount: 0, count: 0 },
    paid: status.paid ?? { amount: 0, count: 0 },
    draft: status.draft ?? { amount: 0, count: 0 },
    revenue: months.map((key) => ({ month: key, amount: month[key] ?? 0 })),
  };
};
