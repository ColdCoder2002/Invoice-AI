import cron from "node-cron";
import Invoice from "../models/invoice.model.js";
import logger from "../utils/logger.js";

const TIMEZONE = "Asia/Kolkata";

// dueDate UTC midnight pe save hoti hai, isliye India ki aaj ki date ko bhi waise hi banate hain
const startOfToday = () =>
  new Date(new Date().toLocaleDateString("en-CA", { timeZone: TIMEZONE }));

// orgId do to sirf us org ke, warna sabke
export const markOverdueInvoices = async (orgId) => {
  const filter = { status: { $in: ["sent", "viewed"] }, dueDate: { $lt: startOfToday() } };
  if (orgId) filter.org = orgId;

  const { modifiedCount } = await Invoice.updateMany(filter, {
    $set: { status: "overdue" },
    $push: { statusHistory: { status: "overdue", changedAt: new Date() } },
  });
  return modifiedCount;
};

export const startOverdueJob = () =>
  cron.schedule(
    "5 0 * * *", // roz raat 12:05
    async () => {
      try {
        const count = await markOverdueInvoices();
        logger.info(`Overdue job: ${count} invoice(s) updated`);
      } catch (error) {
        logger.error("Overdue job failed", { stack: error.stack });
      }
    },
    { timezone: TIMEZONE },
  );
