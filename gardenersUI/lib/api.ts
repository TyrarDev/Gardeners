import axios from "axios";

const baseURL = process.env.NEXT_PUBLIC_API_URL || "https://localhost:7094";

// Khởi tạo instance Axios dùng chung toàn bộ ứng dụng Frontend gọi trực tiếp Backend ASP.NET Core
export const api = axios.create({
  baseURL,
  withCredentials: true, // BẮT BUỘC: Cho phép gửi và nhận HttpOnly Cookie (accessToken, refreshToken) tự động
  headers: {
    "Content-Type": "application/json",
  },
  // Cho phép nhận status 400 để xử lý validation/thông báo lỗi tùy chỉnh ở client mà không bị crash
  validateStatus: (status) => status >= 200 && status < 500,
});

// Trạng thái hàng đợi phục vụ Auto-Refresh Token
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

/**
 * Xử lý Auto-Refresh Token khi phát hiện mã 401 Unauthorized
 */
const handleUnauthorizedResponse = async (originalRequest: any, fallbackResponse?: any) => {
  // Bỏ qua nếu là request auth công khai hoặc request đã retry trước đó
  if (
    !originalRequest ||
    originalRequest._retry ||
    originalRequest.url?.includes("/api/auth/refresh-token") ||
    originalRequest.url?.includes("/api/auth/login") ||
    originalRequest.url?.includes("/api/auth/logout") ||
    originalRequest.url?.includes("/api/auth/social-login") ||
    originalRequest.url?.includes("/api/auth/register")
  ) {
    return fallbackResponse;
  }

  // Đánh dấu request này đang được retry để tránh lặp vô tận
  originalRequest._retry = true;

  // Nếu đang có tiến trình refresh token khác đang chạy, xếp hàng đợi
  if (isRefreshing) {
    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    })
      .then(() => api(originalRequest))
      .catch((err) => Promise.reject(err));
  }

  isRefreshing = true;

  try {
    // Gọi trực tiếp axios gốc để tránh interceptor lặp vô hạn
    const refreshRes = await axios.post(
      `${baseURL}/api/auth/refresh-token`,
      {},
      {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (refreshRes.status === 200 && refreshRes.data?.success) {
      // Cấp mới token thành công, giải phóng hàng đợi và retry request ban đầu
      processQueue(null);
      return api(originalRequest);
    } else {
      processQueue(new Error("Phiên đăng nhập đã hết hạn."));
      return fallbackResponse;
    }
  } catch (refreshErr) {
    processQueue(refreshErr);
    return fallbackResponse;
  } finally {
    isRefreshing = false;
  }
};

// Response Interceptor: Bắt mã 401 cả ở nhánh fulfilled (do validateStatus cho phép < 500) và nhánh rejected
api.interceptors.response.use(
  async (response) => {
    if (response.status === 401) {
      const retried = await handleUnauthorizedResponse(response.config, response);
      if (retried) return retried;
    }
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      const retried = await handleUnauthorizedResponse(error.config, error.response);
      if (retried) return retried;
    }

    // Nếu không có response (ERR_NETWORK, ERR_CONNECTION_REFUSED, mất mạng)
    if (typeof window !== "undefined" && !error.response && error.code !== "ERR_CANCELED") {
      const isBrowserOffline = typeof navigator !== "undefined" && !navigator.onLine;
      window.dispatchEvent(
        new CustomEvent("app:network-error", {
          detail: {
            type: isBrowserOffline ? "internet" : "server",
            message: isBrowserOffline
              ? "Mất kết nối Internet"
              : "Không thể kết nối đến máy chủ API (Port 7094)",
            url: error.config?.url,
          },
        })
      );
    }

    return Promise.reject(error);
  }
);

export default api;
