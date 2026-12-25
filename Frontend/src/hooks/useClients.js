import { clientApi } from "../api/client.api.js";
import { useFetch } from "./useFetch.js";

export const useClients = ({ page = 1, limit = 10, search = "" }) =>
  useFetch(`clients|${page}|${limit}|${search}`, (signal) =>
    clientApi.list({ page, limit, search: search || undefined }, signal),
  );
