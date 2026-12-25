import { api, unwrap } from "./axiosInstance.js";

export const settingsApi = {
  updateOrganization: (body) => unwrap(api.patch("/organization", body)),
  billing: (signal) => unwrap(api.get("/billing", { signal })),
  upgrade: () => unwrap(api.post("/billing/upgrade")),
  team: (signal) => unwrap(api.get("/team", { signal })),
  invite: (body) => unwrap(api.post("/team/invites", body)),
  cancelInvite: (id) => api.delete(`/team/invites/${id}`),
  removeMember: (id) => api.delete(`/team/members/${id}`),
};
