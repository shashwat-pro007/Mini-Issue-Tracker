import axios from "axios";

// withCredentials is what makes the browser send the HTTP-only auth cookie.
// "/api" goes through the Vite proxy in development; set VITE_API_URL to an
// absolute URL (e.g. http://localhost:5000/api) to call the API directly.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/**
 * Central 401 handling: any protected request that comes back 401 means the
 * session is gone, so we notify AuthContext which clears the user and lets
 * ProtectedRoute redirect to /login. Auth endpoints are excluded so a failed
 * login shows its message instead of a redirect.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isAuthRequest =
      url.includes("/auth/me") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (status === 401 && !isAuthRequest) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    return Promise.reject(error);
  }
);

/** Turns an axios error into a readable message for the UI. */
export function getErrorMessage(error, fallback = "Something went wrong") {
  const data = error?.response?.data;
  if (data?.errors?.length) {
    return data.errors.map((item) => item.msg).join(" ");
  }
  return data?.message || error?.message || fallback;
}

export default api;
