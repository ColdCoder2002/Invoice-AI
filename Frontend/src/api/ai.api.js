import { api, unwrap } from "./axiosInstance.js";

export const aiApi = {
  reminder: (invoiceId, tone) => unwrap(api.post(`/ai/invoices/${invoiceId}/reminder`, { tone })),
  summary: (invoiceId) => unwrap(api.post(`/ai/invoices/${invoiceId}/summary`)),
};
