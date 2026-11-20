import { create } from "zustand";

export interface AlertModalConfig {
  isOpen: boolean;
  type?: "error" | "warning" | "network" | "unauthorized" | "forbidden";
  errorName?: string; // Ví dụ: "Network Error: Quyền truy cập bị từ chối"
  errorCode?: string; // Ví dụ: "ERR_AUTH_401_UNAUTHORIZED" hoặc "403_FORBIDDEN"
  title?: string; // Ví dụ: "Yêu cầu quyền Quản trị viên (Admin)"
  message?: string; // Ví dụ: "Bạn chưa đăng nhập hoặc không có quyền truy cập trang quản trị này."
  details?: string; // Thông tin kỹ thuật / endpoint
  primaryActionLabel?: string; // Ví dụ: "Đăng nhập ngay"
  primaryActionHref?: string; // Ví dụ: "/login?redirect=/admin"
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string; // Ví dụ: "Về trang chủ"
  secondaryActionHref?: string; // Ví dụ: "/"
  onSecondaryAction?: () => void;
}

interface AlertModalStore extends AlertModalConfig {
  openAlertModal: (config: Partial<AlertModalConfig>) => void;
  closeAlertModal: () => void;
  openAdminAuthError: (customMessage?: string, isForbiddenRole?: boolean) => void;
}

const DEFAULT_CONFIG: AlertModalConfig = {
  isOpen: false,
  type: "error",
  errorName: "Lỗi phân quyền & Xác thực",
  errorCode: "ERR_AUTH_401_UNAUTHORIZED",
  title: "Yêu cầu quyền Quản trị viên",
  message: "Bạn chưa đăng nhập hoặc không có quyền truy cập trang này. Vui lòng đăng nhập với tài khoản Quản trị viên để tiếp tục.",
  details: "Endpoint: /admin • Giao thức: HTTPS Bearer • Quyền hạn yêu cầu: Role Admin",
  primaryActionLabel: "Đăng nhập tài khoản Admin",
  primaryActionHref: "/login?redirect=/admin",
  secondaryActionLabel: "Trở về Trang chủ",
  secondaryActionHref: "/",
};

export const useAlertModalStore = create<AlertModalStore>((set) => ({
  ...DEFAULT_CONFIG,

  openAlertModal: (config) =>
    set((state) => ({
      ...state,
      ...config,
      isOpen: true,
    })),

  closeAlertModal: () =>
    set({
      isOpen: false,
    }),

  openAdminAuthError: (customMessage, isForbiddenRole = false) => {
    if (isForbiddenRole) {
      set({
        isOpen: true,
        type: "forbidden",
        errorName: "Truy cập bị từ chối (Access Denied / Forbidden)",
        errorCode: "HTTP 403 FORBIDDEN - ERR_ROLE_INSUFFICIENT",
        title: "Tài khoản không đủ quyền Quản trị",
        message:
          customMessage ||
          "Tài khoản của bạn hiện có vai trò Khách hàng (Customer), không được phép truy cập vào Hệ thống Quản trị Gardeners. Vui lòng đăng nhập bằng tài khoản Quản trị viên (Admin).",
        details: "Tài nguyên: /admin • Quyền hiện tại: Customer • Quyền yêu cầu: Admin • Mã lỗi mạng: 403 Forbidden",
        primaryActionLabel: "Đổi tài khoản Admin khác",
        primaryActionHref: "/login?redirect=/admin",
        secondaryActionLabel: "Về trang chủ",
        secondaryActionHref: "/",
      });
    } else {
      set({
        isOpen: true,
        type: "unauthorized",
        errorName: "Lỗi xác thực & Mạng (Network Auth Error)",
        errorCode: "HTTP 401 UNAUTHORIZED - ERR_AUTH_REQUIRED",
        title: "Bạn chưa đăng nhập Quản trị viên",
        message:
          customMessage ||
          "Bạn không có quyền truy cập trang này vì chưa đăng nhập tài khoản Quản trị viên. Vui lòng đăng nhập bằng tài khoản Admin để tiếp tục vào Bảng điều khiển.",
        details: "Tài nguyên: /admin • Phiên làm việc: Chưa có Bearer Token / Cookie hợp lệ • Mã lỗi: 401 Unauthorized",
        primaryActionLabel: "Đăng nhập ngay",
        primaryActionHref: "/login?redirect=/admin",
        secondaryActionLabel: "Về trang chủ",
        secondaryActionHref: "/",
      });
    }
  },
}));

