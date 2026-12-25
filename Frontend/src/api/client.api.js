import { api, unwrap } from "./axiosInstance.js";

export const clientApi = {
  list: (params, signal) => unwrap(api.get("/clients", { params, signal })),
  create: (body) => unwrap(api.post("/clients", body)),
  update: (id, body) => unwrap(api.patch(`/clients/${id}`, body)),
  remove: (id) => api.delete(`/clients/${id}`),
};
