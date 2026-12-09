import axios from "axios";

const http = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

let refreshing = null;

const refreshSession = () => {
  if (!refreshing) {
    refreshing = http.post("/auth/refresh").finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
};

let onSessionExpired = () => {};
export const setOnSessionExpired = (fn) => {
  onSessionExpired = fn;
};

http.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const code = err.response?.data?.error?.code;

    // only an expired access token is worth a refresh, and only once per request
    if (code !== "TOKEN_EXPIRED" || original._retried) {
      return Promise.reject(err);
    }
    original._retried = true;

    try {
      await refreshSession();
    } catch (refreshErr) {
      onSessionExpired();
      return Promise.reject(refreshErr);
    }
    return http(original);
  }
);

// pull a readable message out of our api error shape
// for 400s show the first field problem, it's more useful than "Invalid request"
export const errorMessage = (err) => {
  const error = err.response?.data?.error;
  if (error?.details?.length) return error.details[0].message;
  return error?.message || "Something went wrong, please try again";
};

export default http;
