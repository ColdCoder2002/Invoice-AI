import { api, unwrap } from "./axiosInstance.js";

export const invoiceApi = {
  list: (params, signal) => unwrap(api.get("/invoices", { params, signal })),
  stats: (signal) => unwrap(api.get("/invoices/stats", { signal })),
  get: (id, signal) => unwrap(api.get(`/invoices/${id}`, { signal })),
  create: (body) => unwrap(api.post("/invoices", body)),
  update: (id, body) => unwrap(api.patch(`/invoices/${id}`, body)),
  remove: (id) => api.delete(`/invoices/${id}`),
  setStatus: (id, status) => unwrap(api.patch(`/invoices/${id}/status`, { status })),
  send: (id) => unwrap(api.post(`/invoices/${id}/send`)),
  paymentLink: (id) => unwrap(api.post(`/payments/invoices/${id}/link`)),
  pdf: (id) => api.get(`/invoices/${id}/pdf`, { responseType: "blob" }).then((res) => res.data),
};
