export const INVOICE_STATUSES = ["draft", "sent", "viewed", "paid", "overdue", "cancelled"];

// Kis status se kis status pe ja sakte hain
export const VALID_TRANSITIONS = {
  draft: ["sent", "cancelled"],
  sent: ["viewed", "paid", "overdue", "cancelled"],
  viewed: ["paid", "overdue", "cancelled"],
  overdue: ["paid", "cancelled"],
  paid: [],
  cancelled: [],
};

export const PAYABLE_STATUSES = ["sent", "viewed", "overdue"];

export const canTransition = (from, to) => VALID_TRANSITIONS[from]?.includes(to) ?? false;
