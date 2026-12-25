import { api, unwrap } from "./axiosInstance.js";

export const authApi = {
  me: () => unwrap(api.get("/auth/me")),
  login: (body) => unwrap(api.post("/auth/login", body)),
  register: (body) => unwrap(api.post("/auth/register", body)),
  acceptInvite: (body) => unwrap(api.post("/auth/accept-invite", body)),
  logout: () => api.post("/auth/logout"),
};
