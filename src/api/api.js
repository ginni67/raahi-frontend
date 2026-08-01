import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Runs before every request — attaches the saved login token, if we have one.
// This is what lets protected routes (like broadcasting a ride) know who you are.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("raahi_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;