"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Edit2,
  Eye,
  KeyRound,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";
import AdminStatCards from "@/components/admin/AdminStatCards";
import { Checkbox } from "@/components/ui/Checkbox";
import ConfirmActionModal from "@/components/modals/ConfirmActionModal";
import {
  getRoleBadgeClass,
  PERMISSION_MODULES,
  ROLE_BADGE_STYLES,
  RoleItem,
  useAdminPermissions,
} from "@/lib/permissions";

const VIEW_ONLY_PRESET = PERMISSION_MODULES.map((m) => m.viewPerm);
const SALES_PRESET = [
  "dashboard.view",
  "products.view",
  "orders.view",
  "orders.manage",
  "users.view",
  "vouchers.view",
  "conversations.view",
];
const ALL_PERMS_PRESET = PERMISSION_MODULES.flatMap((m) =>
  m.managePerm ? [m.viewPerm, m.managePerm] : [m.viewPerm]
);

export default function AdminRolesView() {
  const { can } = useAdminPermissions();
  const canManageRoles = can("roles.manage");

  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [backendNeedsRestart, setBackendNeedsRestart] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalReadOnly, setModalReadOnly] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null);
  const [saving, setSaving] = useState(false);

  // Form fields
  const [roleName, setRoleName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [badgeColor, setBadgeColor] = useState("emerald");
  const [canAccessAdmin, setCanAccessAdmin] = useState(true);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  // Delete confirm modal
  const [deletingRole, setDeletingRole] = useState<RoleItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/roles");
      if (res.status >= 200 && res.status < 300 && Array.isArray(res.data)) {
        setBackendNeedsRestart(false);
        setRoles(res.data);
      } else if (res.status === 404) {
        setBackendNeedsRestart(true);
        toast.warning(
          "Cần khởi động lại Backend",
          "Backend hiện tại đang chạy phiên bản cũ (từ trước khi thêm API /api/admin/roles). Vui lòng Stop & Run lại Backend trong Visual Studio!"
        );
      } else {
        showApiErrorModal(res.status, res.data, "GET /api/admin/roles");
      }
    } catch {
      toast.error("Lỗi kết nối", "Không thể tải danh sách vai trò phân quyền.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  const filteredRoles = useMemo(() => {
    const kw = searchTerm.trim().toLowerCase();
    if (!kw) return roles;
    return roles.filter(
      (r) =>
        r.roleName.toLowerCase().includes(kw) ||
        r.displayName.toLowerCase().includes(kw) ||
        r.description.toLowerCase().includes(kw)
    );
  }, [roles, searchTerm]);

  const stats = useMemo(() => {
    const adminPortalRoles = roles.filter((r) => r.canAccessAdmin).length;
    const customRoles = roles.filter((r) => !r.isSystem).length;
    const staffAssignedUsers = roles
      .filter((r) => r.canAccessAdmin)
      .reduce((sum, r) => sum + (r.userCount || 0), 0);
    return { adminPortalRoles, customRoles, staffAssignedUsers };
  }, [roles]);

  const openCreateModal = () => {
    setEditingRole(null);
    setModalReadOnly(false);
    setRoleName("");
    setDisplayName("");
    setDescription("");
    setBadgeColor("sky");
    setCanAccessAdmin(true);
    setSelectedPermissions([...VIEW_ONLY_PRESET]);
    setIsModalOpen(true);
  };

  const openEditOrInspectModal = (role: RoleItem, readOnly: boolean) => {
    const isAdmin = role.roleName.toLowerCase() === "admin";
    setEditingRole(role);
    setModalReadOnly(readOnly);
    setRoleName(role.roleName);
    setDisplayName(role.displayName);
    setDescription(role.description || "");
    setBadgeColor(role.badgeColor || "emerald");
    setCanAccessAdmin(role.canAccessAdmin);
    setSelectedPermissions(
      isAdmin || role.permissions.includes("*")
        ? [...ALL_PERMS_PRESET]
        : [...role.permissions]
    );
    setIsModalOpen(true);
  };

  const togglePermission = (perm: string, checked: boolean) => {
    if (modalReadOnly) return;
    setSelectedPermissions((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(perm);
        if (perm.endsWith(".manage")) {
          const viewKey = perm.slice(0, -".manage".length) + ".view";
          next.add(viewKey);
        }
      } else {
        next.delete(perm);
        if (perm.endsWith(".view")) {
          const manageKey = perm.slice(0, -".view".length) + ".manage";
          next.delete(manageKey);
        }
      }
      return Array.from(next);
    });
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (modalReadOnly) {
      setIsModalOpen(false);
      return;
    }

    const cleanCode = roleName.trim();
    if (!cleanCode) {
      toast.error("Thiếu mã vai trò", "Vui lòng nhập tên định danh vai trò (VD: Staff, Warehouse, Content).");
      return;
    }

    const isEditingAdmin = editingRole?.roleName.toLowerCase() === "admin";
    const isEditingCustomer = editingRole?.roleName.toLowerCase() === "customer";

    if (!isEditingAdmin && !isEditingCustomer && canAccessAdmin && selectedPermissions.length === 0) {
      toast.warning(
        "Chưa chọn quyền nào",
        "Nếu bật truy cập Cổng Quản trị, vui lòng chọn ít nhất 1 quyền xem giao diện."
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        roleName: cleanCode,
        displayName: displayName.trim() || cleanCode,
        description: description.trim(),
        badgeColor,
        canAccessAdmin: isEditingAdmin ? true : isEditingCustomer ? false : canAccessAdmin,
        permissions: isEditingAdmin
          ? ["*"]
          : !canAccessAdmin || isEditingCustomer
          ? []
          : selectedPermissions,
      };

      const res = editingRole
        ? await api.put(`/api/admin/roles/${editingRole.id}`, payload)
        : await api.post("/api/admin/roles", payload);

      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        toast.success(
          editingRole ? "Đã cập nhật vai trò" : "Đã tạo vai trò mới",
          res.data.message || "Phân quyền đã được lưu vào hệ thống."
        );
        setIsModalOpen(false);
        loadRoles();
      } else {
        toast.error("Không thể lưu vai trò", res.data?.message || "Dữ liệu không hợp lệ.");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể kết nối máy chủ khi lưu vai trò.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteRole = async () => {
    if (!deletingRole) return;
    setIsDeleting(true);
    try {
      const res = await api.delete(`/api/admin/roles/${deletingRole.id}`);
      if (res.status >= 200 && res.status < 300 && res.data?.success) {
        toast.success("Đã xóa vai trò", res.data.message || `Đã xóa vai trò ${deletingRole.roleName}.`);
        setDeletingRole(null);
        loadRoles();
      } else {
        toast.error("Không thể xóa vai trò", res.data?.message || "Thao tác bị từ chối.");
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể kết nối máy chủ để xóa vai trò.");
    } finally {
      setIsDeleting(false);
    }
  };

  const renderPermissionSummary = (role: RoleItem) => {
    if (role.roleName.toLowerCase() === "admin" || role.permissions.includes("*")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50">
          <Sparkles className="w-3.5 h-3.5" />
          Toàn quyền hệ thống (Full Access)
        </span>
      );
    }
    if (!role.canAccessAdmin || role.permissions.length === 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
          Chỉ sử dụng Website mua sắm
        </span>
      );
    }

    const viewCount = role.permissions.filter((p) => p.endsWith(".view")).length;
    const manageCount = role.permissions.filter((p) => p.endsWith(".manage")).length;

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200/70 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50">
          <Eye className="w-3 h-3" />
          {viewCount} mục được xem
        </span>
        {manageCount > 0 ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50">
            <Edit2 className="w-3 h-3" />
            {manageCount} quyền chỉnh sửa
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            Chỉ xem (Không sửa/xóa)
          </span>
        )}
      </div>
    );
  };

  const isEditingAdmin = editingRole?.roleName.toLowerCase() === "admin";
  const isEditingCustomer = editingRole?.roleName.toLowerCase() === "customer";

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {/* KPI SUMMARY */}
      <AdminStatCards
        items={[
          {
            label: "Tổng số vai trò",
            value: roles.length,
            badgeText: "Roles",
            badgeClassName:
              "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
          },
          {
            label: "Vào được trang Quản trị",
            value: stats.adminPortalRoles,
            badgeText: "Nội bộ",
            badgeClassName:
              "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
          },
          {
            label: "Vai trò tùy chỉnh",
            value: stats.customRoles,
            badgeText: "Mở rộng",
            badgeClassName: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
          },
          {
            label: "Nhân sự quản trị & vận hành",
            value: stats.staffAssignedUsers,
            badgeText: "Tài khoản",
            badgeClassName: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
          },
        ]}
      />

      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Quản lý Vai trò & Ma trận Phân quyền (RBAC)
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {roles.length} vai trò
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Thiết lập vai trò (Admin, Nhân viên chỉ xem, Vận đơn...) và kiểm soát chi tiết quyền Xem / Thêm / Sửa / Xóa trên từng phân hệ.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadRoles}
            className="p-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 cursor-pointer"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          {canManageRoles && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-700/25 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm vai trò mới</span>
            </button>
          )}
        </div>
      </div>

      {/* SEARCH */}
      {backendNeedsRestart && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/70 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-extrabold text-sm">
              ⚠️ Máy chủ Backend chưa được khởi động lại với mã nguồn mới
            </p>
            <p className="mt-0.5 text-amber-800 dark:text-amber-300">
              API <code className="font-mono font-bold">/api/admin/roles</code> vừa mới được thêm. Bạn hãy bấm <strong>Restart (Ctrl + Shift + F5)</strong> hoặc <strong>Stop &amp; Run</strong> lại Backend trong Visual Studio, sau đó bấm nút Làm mới để nạp đủ 4 vai trò (Admin, Customer, Staff, Sales) từ PostgreSQL nhé!
            </p>
          </div>
          <button
            type="button"
            onClick={loadRoles}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold shrink-0 cursor-pointer"
          >
            Thử tải lại ngay
          </button>
        </div>
      )}

      <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo mã Role (Staff, Sales...), tên hiển thị hoặc mô tả nhiệm vụ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-hidden"
          />
        </div>
      </div>

      {/* ROLES TABLE */}
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-zinc-500 dark:text-zinc-400 text-[11px] font-bold uppercase tracking-wider border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Vai trò & Mã định danh</th>
                <th className="py-3.5 px-4">Mô tả nhiệm vụ</th>
                <th className="py-3.5 px-4">Phạm vi quyền hạn</th>
                <th className="py-3.5 px-4 text-center">Thành viên</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-xs text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin text-emerald-600 mx-auto mb-2" />
                    Đang tải danh sách phân quyền...
                  </td>
                </tr>
              ) : filteredRoles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-xs text-zinc-500">
                    Không tìm thấy vai trò nào phù hợp.
                  </td>
                </tr>
              ) : (
                filteredRoles.map((role) => {
                  const badgeCls = getRoleBadgeClass(role.badgeColor);
                  return (
                    <tr
                      key={role.id}
                      className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${badgeCls}`}
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              {role.roleName}
                            </span>
                            {role.isSystem && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                                <Lock className="w-2.5 h-2.5" />
                                Mặc định
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {role.displayName}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {role.description || "—"}
                      </td>

                      <td className="py-3.5 px-4">{renderPermissionSummary(role)}</td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-xs font-bold">
                          <Users className="w-3.5 h-3.5 text-zinc-400" />
                          {role.userCount}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditOrInspectModal(role, true)}
                            className="p-2 rounded-xl text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/50 dark:text-sky-400 transition-colors cursor-pointer"
                            title="Xem chi tiết ma trận quyền"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {canManageRoles && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditOrInspectModal(role, false)}
                                className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 dark:text-emerald-400 transition-colors cursor-pointer"
                                title="Chỉnh sửa phân quyền vai trò"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {!role.isSystem && (
                                <button
                                  type="button"
                                  onClick={() => setDeletingRole(role)}
                                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
                                  title="Xóa vai trò"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </>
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

      {/* ROLE CREATE / EDIT / VIEW MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            key="admin-role-modal"
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 select-none"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !saving && setIsModalOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 14 }}
              transition={{ type: "spring", damping: 25, stiffness: 320 }}
              className="relative w-full max-w-4xl max-h-[92vh] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-zinc-900 dark:text-zinc-100">
                      {modalReadOnly
                        ? `Chi tiết vai trò: ${editingRole?.displayName || ""}`
                        : editingRole
                        ? `Cấu hình phân quyền: ${editingRole.displayName}`
                        : "Tạo vai trò & Phân quyền mới"}
                    </h3>
                    <p className="text-xs text-zinc-500">
                      Tích chọn quyền Xem giao diện hoặc quyền Thêm / Sửa / Xóa cho từng phân hệ
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => !saving && setIsModalOpen(false)}
                  className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <form
                onSubmit={handleSaveRole}
                className="flex-1 overflow-y-auto thin-scrollbar p-6 space-y-5"
              >
                {/* Basic Role Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                      Mã vai trò (Role Code) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={modalReadOnly || Boolean(editingRole?.isSystem)}
                      value={roleName}
                      onChange={(e) => setRoleName(e.target.value)}
                      placeholder="VD: Staff, Sales, Content, Kế toán..."
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 disabled:opacity-60"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                      Tên hiển thị tiếng Việt <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={modalReadOnly}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="VD: Nhân viên xem (Chỉ đọc)"
                      className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300">
                    Mô tả chức trách & phạm vi công việc
                  </label>
                  <input
                    type="text"
                    disabled={modalReadOnly}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="VD: Chỉ được xem sản phẩm, đơn hàng và khách hàng, không được phép chỉnh sửa hay xóa dữ liệu."
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 disabled:opacity-60"
                  />
                </div>

                {/* Color Picker + Admin Portal Access */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-zinc-200/70 dark:border-zinc-700/70">
                  <div>
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-100 mb-2">
                      Màu sắc nhãn nhận diện:
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {Object.entries(ROLE_BADGE_STYLES).map(([colorKey, style]) => {
                        const selected = badgeColor === colorKey;
                        return (
                          <button
                            key={colorKey}
                            type="button"
                            disabled={modalReadOnly}
                            onClick={() => setBadgeColor(colorKey)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer disabled:cursor-default ${
                              selected
                                ? `${style.badge} ring-2 ring-emerald-500/40`
                                : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
                            }`}
                          >
                            <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
                            <span>{style.label}</span>
                            {selected && <Check className="w-3 h-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 lg:pt-0 border-t lg:border-t-0 border-zinc-200 dark:border-zinc-700 shrink-0">
                    <Checkbox
                      size="md"
                      disabled={modalReadOnly || isEditingAdmin || isEditingCustomer}
                      checked={isEditingAdmin ? true : isEditingCustomer ? false : canAccessAdmin}
                      onChange={(e) => setCanAccessAdmin(e.target.checked)}
                      label="Cho phép vào Cổng Quản trị (/admin)"
                      description="Tắt nếu đây là nhóm khách mua hàng bên ngoài"
                    />
                  </div>
                </div>

                {/* Permission Matrix */}
                {(isEditingAdmin || (!isEditingCustomer && canAccessAdmin)) && (
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-700 dark:text-zinc-200">
                          Ma trận quyền hạn theo từng phân hệ
                        </h4>
                        <p className="text-[11px] text-zinc-500">
                          Nếu chỉ bật cột &quot;Xem giao diện&quot;, các nút Thêm mới, Sửa và Xóa trên phân hệ đó sẽ tự động ẩn đi.
                        </p>
                      </div>

                      {!modalReadOnly && !isEditingAdmin && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedPermissions([...VIEW_ONLY_PRESET])}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-sky-50 hover:bg-sky-100 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/60 cursor-pointer"
                          >
                            ⚡ Mẫu Chỉ xem
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedPermissions([...SALES_PRESET])}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 cursor-pointer"
                          >
                            ⚡ Mẫu Vận đơn
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedPermissions([...ALL_PERMS_PRESET])}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/60 cursor-pointer"
                          >
                            Chọn tất cả
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedPermissions([])}
                            className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300 cursor-pointer"
                          >
                            Bỏ chọn hết
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-zinc-50 dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400 font-bold uppercase text-[11px] border-b border-zinc-200 dark:border-zinc-800">
                          <tr>
                            <th className="py-3 px-4">Phân hệ trên Admin</th>
                            <th className="py-3 px-4 w-44">Xem giao diện</th>
                            <th className="py-3 px-4 w-56">Thêm / Sửa / Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                          {PERMISSION_MODULES.map((mod) => {
                            const hasView =
                              isEditingAdmin || selectedPermissions.includes(mod.viewPerm);
                            const hasManage = mod.managePerm
                              ? isEditingAdmin || selectedPermissions.includes(mod.managePerm)
                              : false;

                            return (
                              <tr
                                key={mod.key}
                                className="hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30"
                              >
                                <td className="py-3 px-4">
                                  <p className="font-bold text-zinc-900 dark:text-zinc-100">
                                    {mod.label}
                                  </p>
                                  <p className="text-[11px] text-zinc-400">{mod.description}</p>
                                </td>

                                <td className="py-3 px-4">
                                  <Checkbox
                                    size="sm"
                                    disabled={modalReadOnly || isEditingAdmin}
                                    checked={hasView}
                                    onChange={(e) =>
                                      togglePermission(mod.viewPerm, e.target.checked)
                                    }
                                    label="Được xem"
                                  />
                                </td>

                                <td className="py-3 px-4">
                                  {mod.managePerm ? (
                                    <Checkbox
                                      size="sm"
                                      disabled={modalReadOnly || isEditingAdmin}
                                      checked={hasManage}
                                      onChange={(e) =>
                                        togglePermission(mod.managePerm!, e.target.checked)
                                      }
                                      label={mod.manageLabel || "Thêm, sửa & xóa"}
                                    />
                                  ) : (
                                    <span className="text-[11px] text-zinc-400 italic">
                                      Chỉ tra cứu (Read-only)
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Modal Footer */}
                <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold cursor-pointer"
                  >
                    {modalReadOnly ? "Đóng" : "Hủy bỏ"}
                  </button>

                  {!modalReadOnly && (
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-60"
                    >
                      {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{editingRole ? "Lưu cập nhật quyền" : "Tạo vai trò ngay"}</span>
                    </button>
                  )}
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmActionModal
        isOpen={Boolean(deletingRole)}
        onClose={() => !isDeleting && setDeletingRole(null)}
        onConfirm={confirmDeleteRole}
        loading={isDeleting}
        title={`Xóa vai trò "${deletingRole?.displayName || ""}"?`}
        description="Vai trò này sẽ bị xóa vĩnh viễn khỏi danh sách phân quyền. Chỉ có thể xóa khi không còn tài khoản nào đang gắn vai trò này."
        confirmText="Xác nhận xóa"
        cancelText="Giữ lại"
      />
    </div>
  );
}
