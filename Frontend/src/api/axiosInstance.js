import axios from "axios";

export const api = axios.create({ baseURL: "/api/v1", withCredentials: true, timeout: 60_000 });

// Backend har response ko { data, message } mein wrap karta hai
export const unwrap = (promise) => promise.then((res) => res.data.data);

let onSessionExpired = () => {};
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

// In routes pe 401 ka matlab "token expire" nahi hai
const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh-token", "/auth/accept-invite"];

// Ek saath kai 401 aayein to bhi refresh sirf ek baar chale
let refreshPromise = null;
const refreshSession = () => {
  refreshPromise ??= api.post("/auth/refresh-token").finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    if (response?.status !== 401 || config.retried || NO_REFRESH.includes(config.url)) throw error;

    try {
      await refreshSession();
    } catch (refreshError) {
      // Network error pe logout nahi karna, sirf jab server session ko mana kare
      if (refreshError.response?.status === 401) onSessionExpired();
      throw error;
    }
    return api({ ...config, retried: true });
  },
);
