import axios from "axios";
import { AuthStorage } from "../utils/AuthStorage.util";
import { BASE_URL } from "./env.config";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// 🔁 Track if refresh is already running
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

// ===============================
// 1️⃣ Add access-token to headers
// ===============================

api.interceptors.request.use(async (config: any) => {
  const token = await AuthStorage.getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  config.headers["x-app-context"] = "RADIX"; //SERWISE

  console.log(`[API Req] ${config.method?.toUpperCase()} ${config.url}`, config.data ? JSON.stringify(config.data, null, 2) : '');

  return config;
});

// ===============================
// 2️⃣ Handle 401 → auto refresh
// ===============================

api.interceptors.response.use(
  async (response) => {
    console.log(`[API Res] ${response.config.method?.toUpperCase()} ${response.config.url} ${response.status}`, response.data ? JSON.stringify(response.data, null, 2) : '');
    // Consume rolling access token issued by the backend on every authenticated request
    const newToken = response.headers["x-new-access-token"];
    if (newToken) {
      const refreshToken = await AuthStorage.getRefreshToken();
      await AuthStorage.setTokens(newToken, refreshToken ?? "");
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    console.log(`[API Err] ${error.config?.method?.toUpperCase()} ${error.config?.url} ${error.response?.status || 'Network Error'}`, error.response?.data ? JSON.stringify(error.response.data, null, 2) : error.message);

    // If 401 & not refresh already triggered
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = await AuthStorage.getRefreshToken();
      if (!refreshToken) {
        // await AuthStorage.clearTokens();
        return Promise.reject(error);
      }

      // Start refresh request once
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = "Bearer " + token;
            return api(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      isRefreshing = true;

      try {
        // 🔥 Call refresh endpoint
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const tokens = data?.data?.tokens || data?.tokens || data;
        const newAccess = tokens?.accessToken || tokens?.access_token || data?.accessToken;
        const newRefresh = tokens?.refreshToken || tokens?.refresh_token || data?.refreshToken;

        await AuthStorage.setTokens(newAccess, newRefresh);

        api.defaults.headers.Authorization = "Bearer " + newAccess;

        processQueue(null, newAccess);
        return api(originalRequest);
      } catch (err: any) {
        processQueue(err, null);
        if (err.response?.status === 401) {
          // await AuthStorage.clearTokens();
        }
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
