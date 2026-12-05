"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  Loader2,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Unlock,
  Users,
  X,
} from "lucide-react";
import api from "@/lib/api";
import Select from "@/components/ui/Select";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";
import AdminStatCards from "@/components/admin/AdminStatCards";
import UserAvatar from "@/components/ui/UserAvatar";
import {
  getRoleBadgeClass,
  RoleItem,
  useAdminPermissions,
} from "@/lib/permissions";

interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  avatar?: string | null;
  role: string;
  isDisable: boolean;
  isEmailVerified: boolean;
  twoStep: boolean;
  createdAt: string;
  orderCount: number;
  totalSpend: number;
}

interface AdminUserDetail extends AdminUserItem {
  hasGoogle?: boolean;
  hasFacebook?: boolean;
  hasZalo?: boolean;
  orders: Array<{
    id: string;
    orderCode: string;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    paymentMethod: string;
    createdAt: string;
  }>;
}

export default function AdminUsersView() {
  const { can } = useAdminPermissions();
  const canManageUsers = can("users.manage");

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [stats, setStats] = useState({
    totalAll: 0,
    activeCount: 0,
    lockedCount: 0,
    adminCount: 0,
  });
  const [keyword, setKeyword] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [detailUser, setDetailUser] = useState<AdminUserDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      const res = await api.get("/api/admin/roles");
      if (res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
        setRoles(res.data);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/users", {
        params: {
          keyword: keyword.trim() || undefined,
          role: roleFilter !== "ALL" ? roleFilter : undefined,
          status: statusFilter !== "ALL" ? statusFilter : undefined,
          page: 1,
          pageSize: 50,
        },
      });
      if (res.status >= 200 && res.status < 300 && res.data) {
        setUsers(Array.isArray(res.data.items) ? res.data.items : []);
        if (res.data.stats) setStats(res.data.stats);
      } else {
        showApiErrorModal(res.status, res.data, "GET /api/admin/users");
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể tải danh sách khách hàng.");
    } finally {
      setLoading(false);
    }
  }, [keyword, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleOpenDetail = async (userId: string) => {
    setLoadingDetail(true);
    try {
      const res = await api.get(`/api/admin/users/${userId}`);
      if (res.status >= 200 && res.status < 300 && res.data) {
        setDetailUser(res.data as AdminUserDetail);
      } else {
        showApiErrorModal(res.status, res.data, `GET /api/admin/users/${userId}`);
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể tải hồ sơ chi tiết khách hàng.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleToggleLock = async (u: AdminUserItem) => {
    setUpdatingId(u.id);
    try {
      const nextDisable = !u.isDisable;
      const res = await api.put(`/api/admin/users/${u.id}/access`, {
        isDisable: nextDisable,
      });
      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        setUsers((prev) =>
          prev.map((x) => (x.id === u.id ? { ...x, isDisable: nextDisable } : x))
        );
        setStats((s) => ({
          ...s,
          lockedCount: s.lockedCount + (nextDisable ? 1 : -1),
          activeCount: s.activeCount + (nextDisable ? -1 : 1),
        }));
        toast.success(
          nextDisable ? "Đã khóa tài khoản" : "Đã mở khóa",
          res.data.message || `Đã cập nhật trạng thái cho ${u.fullName}.`
        );
      } else {
        toast.error("Không thể thực hiện", res.data?.message || "Thao tác bị từ chối.");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể cập nhật trạng thái tài khoản.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRoleChange = async (u: AdminUserItem, newRole: string) => {
    if (u.role.toLowerCase() === newRole.toLowerCase()) return;
    setUpdatingId(u.id);
    try {
      const res = await api.put(`/api/admin/users/${u.id}/access`, {
        role: newRole,
      });
      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        setUsers((prev) =>
          prev.map((x) => (x.id === u.id ? { ...x, role: newRole } : x))
        );
        toast.success("Đã phân quyền", `Tài khoản "${u.fullName}" đã chuyển sang vai trò ${newRole}.`);
        loadUsers();
      } else {
        toast.error("Không thể đổi quyền", res.data?.message || "Thao tác bị từ chối.");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể cập nhật vai trò người dùng.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* KPI Cards */}
      <AdminStatCards
        items={[
          {
            label: "Tổng tài khoản",
            value: stats.totalAll,
            badgeText: "Tổng số",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Đang hoạt động",
            value: stats.activeCount,
            badgeText: "Hoạt động",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Đang bị khóa",
            value: stats.lockedCount,
            badgeText: "Đã khóa",
            badgeClassName: "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
          },
          {
            label: "Quản trị viên (Admin)",
            value: stats.adminCount,
            badgeText: "Admin",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* Filter Bar */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Danh sách Khách hàng & Phân quyền
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Tra cứu lịch sử mua sắm, tổng chi tiêu, cấp quyền Admin hoặc khóa tài khoản vi phạm.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm họ tên, email, SĐT..."
              className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100"
            />
          </div>

          <div className="w-44 shrink-0">
            <Select
              size="sm"
              searchable={false}
              value={roleFilter}
              onChange={(v) => setRoleFilter(String(v))}
              options={[
                { value: "ALL", label: "Mọi vai trò" },
                ...(roles.length > 0
                  ? roles.map((r) => ({
                      value: r.roleName,
                      label: `${r.roleName} (${r.displayName})`,
                    }))
                  : [
                      { value: "Customer", label: "Khách hàng" },
                      { value: "Admin", label: "Quản trị viên" },
                    ]),
              ]}
            />
          </div>

          <div className="w-40 shrink-0">
            <Select
              size="sm"
              searchable={false}
              value={statusFilter}
              onChange={(v) => setStatusFilter(String(v))}
              options={[
                { value: "ALL", label: "Mọi trạng thái" },
                { value: "ACTIVE", label: "Đang hoạt động" },
                { value: "LOCKED", label: "Đang bị khóa" },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={loadUsers}
            className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer shrink-0"
            title="Làm mới"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-500 dark:text-zinc-400 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 font-bold">Thành viên</th>
                <th className="px-4 py-3 font-bold">Liên hệ</th>
                <th className="px-4 py-3 font-bold">Đơn mua & Chi tiêu</th>
                <th className="px-4 py-3 font-bold">Phân quyền</th>
                <th className="px-4 py-3 font-bold">Trạng thái</th>
                <th className="px-4 py-3 font-bold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-xs text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-600 mx-auto mb-2" />
                    Đang tải danh sách khách hàng...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-xs text-zinc-500">
                    Không tìm thấy tài khoản nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const matchedRole = roles.find(
                    (r) => r.roleName.toLowerCase() === (u.role || "Customer").toLowerCase()
                  );
                  const roleValue = matchedRole?.roleName || u.role || "Customer";
                  const roleOptions =
                    roles.length > 0
                      ? roles.map((r) => ({
                          value: r.roleName,
                          label: r.roleName,
                        }))
                      : [
                          { value: "Customer", label: "Customer" },
                          { value: "Admin", label: "Admin" },
                        ];
                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center overflow-hidden shrink-0">
                            <UserAvatar src={u.avatar} name={u.fullName} />
                          </div>
                          <div>
                            <p className="font-bold text-zinc-900 dark:text-zinc-100">{u.fullName}</p>
                            <p className="text-[11px] text-zinc-400">
                              Tham gia: {new Date(u.createdAt).toLocaleDateString("vi-VN")}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-xs space-y-0.5 text-zinc-600 dark:text-zinc-300">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{u.email || "—"}</span>
                        </div>
                        {u.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-zinc-400" />
                            <span>{u.phone}</span>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          {Math.round(u.totalSpend).toLocaleString("vi-VN")} ₫
                        </p>
                        <p className="text-[11px] text-zinc-500">{u.orderCount} đơn hàng</p>
                      </td>

                      <td className="px-4 py-3">
                        {canManageUsers ? (
                          <div className="w-40">
                            <Select
                              size="sm"
                              searchable={false}
                              disabled={updatingId === u.id}
                              value={roleValue}
                              onChange={(val) => handleRoleChange(u, String(val))}
                              options={roleOptions}
                            />
                          </div>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getRoleBadgeClass(
                              matchedRole?.badgeColor ||
                                (roleValue.toLowerCase() === "admin" ? "amber" : "zinc")
                            )}`}
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {matchedRole?.displayName || roleValue}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {u.isDisable ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                            <Lock className="w-3 h-3" />
                            Đã khóa
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            Hoạt động
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(u.id)}
                            className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                            title="Xem lịch sử mua hàng"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {canManageUsers && (
                            <button
                              type="button"
                              disabled={updatingId === u.id}
                              onClick={() => handleToggleLock(u)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                                u.isDisable
                                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                                  : "bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-600 dark:text-rose-300"
                              }`}
                            >
                              {u.isDisable ? (
                                <>
                                  <Unlock className="w-3.5 h-3.5" />
                                  <span>Mở khóa</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Khóa</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Purchase History Modal */}
      {(detailUser || loadingDetail) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => setDetailUser(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <span>Hồ sơ & Lịch sử chi tiêu khách hàng</span>
              </h3>
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                className="p-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {loadingDetail || !detailUser ? (
                <div className="p-8 text-center text-xs text-zinc-500">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-600" />
                  Đang tải hồ sơ...
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-800 text-xs">
                    <div>
                      <p className="text-zinc-400">Họ tên & Email</p>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                        {detailUser.fullName}
                      </p>
                      <p className="text-zinc-500">{detailUser.email}</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Số điện thoại & Địa chỉ</p>
                      <p className="font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
                        {detailUser.phone || "Chưa cập nhật"}
                      </p>
                      <p className="text-zinc-500 truncate">{detailUser.address || "—"}</p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Tổng chi tiêu tích lũy</p>
                      <p className="text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                        {Math.round(detailUser.totalSpend).toLocaleString("vi-VN")} ₫
                      </p>
                      <p className="text-zinc-500">{detailUser.orderCount} đơn đặt hàng</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2 flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Đơn hàng gần đây ({detailUser.orders.length})</span>
                    </h4>
                    {detailUser.orders.length === 0 ? (
                      <p className="text-xs text-zinc-400 italic py-4 text-center">
                        Khách hàng này chưa phát sinh đơn hàng nào.
                      </p>
                    ) : (
                      <div className="divide-y divide-zinc-100 dark:divide-zinc-800 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                        {detailUser.orders.map((o) => (
                          <div
                            key={o.id}
                            className="p-3 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-bold text-zinc-900 dark:text-zinc-100">
                                #{o.orderCode}
                              </p>
                              <p className="text-[11px] text-zinc-400">
                                {new Date(o.createdAt).toLocaleString("vi-VN")} · {o.paymentMethod}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
                                {Math.round(o.totalAmount).toLocaleString("vi-VN")} ₫
                              </p>
                              <span className="text-[11px] font-semibold text-zinc-500">
                                {o.orderStatus}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
