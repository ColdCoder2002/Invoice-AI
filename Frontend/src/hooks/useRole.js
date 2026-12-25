import { useAuthStore } from "../store/authStore.js";

// Sirf UI chhupane ke liye. Asli permission check backend karta hai
export const useRole = () => {
  const role = useAuthStore((state) => state.user?.role);
  return { role, isOwner: role === "owner", canWrite: role === "owner" || role === "member" };
};
