import { invoiceApi } from "../api/invoice.api.js";
import { useFetch } from "./useFetch.js";

export const useInvoices = ({ page, search, status }) =>
  useFetch(`invoices|${page}|${status}|${search}`, (signal) =>
    invoiceApi.list({ page, limit: 10, search: search || undefined, status: status || undefined }, signal),
  );
