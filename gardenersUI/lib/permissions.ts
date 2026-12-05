import { useAuthStore } from "@/stores/useAuthStore";
import type { UserProfile } from "@/types";

export interface RoleItem {
  id: string;
  roleName: string;
  displayName: string;
  description: string;
  badgeColor: string;
  canAccessAdmin: boolean;
  isSystem: boolean;
  userCount: number;
  permissions: string[];
  updatedAt?: string;
}

export interface PermissionModuleDef {
  key: string;
  label: string;
  description: string;
  viewPerm: string;
  managePerm?: string;
  manageLabel?: string;
}

export const PERMISSION_MODULES: PermissionModuleDef[] = [
  {
    key: "dashboard",
    label: "Tổng quan & Thống kê",
    description: "Xem bảng điều khiển tổng quan, doanh thu và biểu đồ phân tích",
    viewPerm: "dashboard.view",
  },
  {
    key: "products",
    label: "Quản lý sản phẩm & Biến thể",
    description: "Danh sách sản phẩm, giá bán, hình ảnh và biến thể SKU",
    viewPerm: "products.view",
    managePerm: "products.manage",
    manageLabel: "Thêm, sửa, xóa & biến thể",
  },
  {
    key: "orders",
    label: "Quản lý đơn hàng",
    description: "Tra cứu đơn hàng, in hóa đơn / phiếu giao và đổi trạng thái vận đơn",
    viewPerm: "orders.view",
    managePerm: "orders.manage",
    manageLabel: "Đổi trạng thái & xóa đơn",
  },
  {
    key: "users",
    label: "Quản lý khách hàng & Tài khoản",
    description: "Xem danh sách thành viên, lịch sử mua sắm, phân quyền và khóa tài khoản",
    viewPerm: "users.view",
    managePerm: "users.manage",
    manageLabel: "Gán vai trò & khóa/mở",
  },
  {
    key: "roles",
    label: "Phân quyền & Vai trò",
    description: "Xem danh sách vai trò và cấu hình ma trận quyền hạn hệ thống",
    viewPerm: "roles.view",
    managePerm: "roles.manage",
    manageLabel: "Tạo, sửa & xóa vai trò",
  },
  {
    key: "categories",
    label: "Danh mục vật tư",
    description: "Xem cây phân loại danh mục chính và danh mục con",
    viewPerm: "categories.view",
    managePerm: "categories.manage",
    manageLabel: "Thêm, sửa & xóa danh mục",
  },
  {
    key: "vouchers",
    label: "Khuyến mãi & Voucher",
    description: "Tra cứu mã giảm giá và chương trình ưu đãi",
    viewPerm: "vouchers.view",
    managePerm: "vouchers.manage",
    manageLabel: "Tạo, sửa & xóa voucher",
  },
  {
    key: "guides",
    label: "Tài liệu tri thức & Cẩm nang",
    description: "Bài viết hướng dẫn làm vườn và kho tri thức RAG cho AI",
    viewPerm: "guides.view",
    managePerm: "guides.manage",
    manageLabel: "Viết mới, sửa & xóa bài",
  },
  {
    key: "conversations",
    label: "Theo dõi hội thoại AI",
    description: "Giám sát lịch sử tư vấn của Chatbot AI với khách hàng",
    viewPerm: "conversations.view",
    managePerm: "conversations.manage",
    manageLabel: "Xóa phiên hội thoại",
  },
  {
    key: "settings",
    label: "Cấu hình hệ thống",
    description: "Giao diện, banner, vận chuyển, email, OAuth, PayOS và Redis cache",
    viewPerm: "settings.view",
    managePerm: "settings.manage",
    manageLabel: "Lưu cấu hình & xóa cache",
  },
  {
    key: "import_export",
    label: "Nhập / Xuất dữ liệu Excel",
    description: "Xuất dữ liệu ra Excel hoặc nhập hàng loạt từ file Excel",
    viewPerm: "import_export.view",
    managePerm: "import_export.manage",
    manageLabel: "Nhập file Excel vào CSDL",
  },
  {
    key: "audit_logs",
    label: "Nhật ký hệ thống",
    description: "Tra cứu lịch sử thao tác và truy vết thay đổi dữ liệu",
    viewPerm: "audit_logs.view",
  },
  {
    key: "developer",
    label: "Cổng Nhà phát triển (API)",
    description: "Xem tài liệu Public API và quản lý khóa đối tác X-API-Key",
    viewPerm: "developer.view",
    managePerm: "developer.manage",
    manageLabel: "Tạo, bật/tắt & xóa API Key",
  },
];

export const ROLE_BADGE_STYLES: Record<
  string,
  { label: string; dot: string; badge: string }
> = {
  amber: {
    label: "Vàng hổ phách",
    dot: "bg-amber-500",
    badge:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
  },
  emerald: {
    label: "Xanh ngọc lục bảo",
    dot: "bg-emerald-500",
    badge:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60",
  },
  sky: {
    label: "Xanh da trời",
    dot: "bg-sky-500",
    badge:
      "bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60",
  },
  indigo: {
    label: "Xanh chàm",
    dot: "bg-indigo-500",
    badge:
      "bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60",
  },
  purple: {
    label: "Tím",
    dot: "bg-purple-500",
    badge:
      "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/60",
  },
  rose: {
    label: "Đỏ hồng",
    dot: "bg-rose-500",
    badge:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60",
  },
  zinc: {
    label: "Xám trung tính",
    dot: "bg-zinc-500",
    badge:
      "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700",
  },
};

export function getRoleBadgeClass(color?: string): string {
  return (
    ROLE_BADGE_STYLES[color || ""]?.badge || ROLE_BADGE_STYLES.emerald.badge
  );
}

export function isSuperAdminUser(user?: UserProfile | null): boolean {
  if (!user) return false;
  const role = user.role?.toLowerCase() || "";
  if (role === "admin" || role === "quản trị viên") return true;
  return Boolean(user.permissions?.includes("*"));
}

export function canAccessAdminPortal(user?: UserProfile | null): boolean {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  if (typeof user.canAccessAdmin === "boolean") return user.canAccessAdmin;
  return Array.isArray(user.permissions) && user.permissions.length > 0;
}

export function hasPermission(
  user: UserProfile | null | undefined,
  ...requiredPerms: string[]
): boolean {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  if (!canAccessAdminPortal(user)) return false;
  if (requiredPerms.length === 0) return true;

  const perms = (user.permissions || []).map((p) => p.toLowerCase());
  if (perms.includes("*")) return true;

  return requiredPerms.some((req) => {
    const target = req.toLowerCase();
    if (perms.includes(target)) return true;
    if (target.endsWith(".view")) {
      const manageEquiv = target.slice(0, -".view".length) + ".manage";
      if (perms.includes(manageEquiv)) return true;
    }
    return false;
  });
}

export const TASK_REQUIRED_PERMISSION: Record<string, string> = {
  dashboard: "dashboard.view",
  analytics: "dashboard.view",
  products: "products.view",
  orders: "orders.view",
  users: "users.view",
  roles: "roles.view",
  categories: "categories.view",
  vouchers: "vouchers.view",
  guides: "guides.view",
  conversations: "conversations.view",
  settings: "settings.view",
  "import-export": "import_export.view",
  "audit-logs": "audit_logs.view",
  developer: "developer.view",
};

export function canViewAdminTask(
  user: UserProfile | null | undefined,
  taskKey: string
): boolean {
  if (taskKey === "profile") return canAccessAdminPortal(user);
  const req = TASK_REQUIRED_PERMISSION[taskKey];
  if (!req) return isSuperAdminUser(user);
  return hasPermission(user, req);
}

export function useAdminPermissions() {
  const user = useAuthStore((s) => s.user);
  return {
    user,
    isSuperAdmin: isSuperAdminUser(user),
    canAccessAdmin: canAccessAdminPortal(user),
    can: (...perms: string[]) => hasPermission(user, ...perms),
    canViewTask: (taskKey: string) => canViewAdminTask(user, taskKey),
  };
}
