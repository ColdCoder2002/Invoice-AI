import axios from "axios";

export const api = axios.create({ baseURL: "/api/v1", withCredentials: true });

// Backend har response ko { data, message } mein wrap karta hai
export const unwrap = (promise) => promise.then((res) => res.data.data);
