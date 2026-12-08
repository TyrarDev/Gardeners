"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { AdminTaskKey } from "@/components/admin/AdminSidebar";
import { toast } from "@/components/ui/Toast";
import api from "@/lib/api";
import { showApiErrorModal } from "@/lib/adminErrors";
import { useAdminPermissions } from "@/lib/permissions";

// Types
import type { ProductItem, ProductVariantItem } from "@/types/product";
import type { CategoryItem } from "@/types/category";
import type { AdminOrderItem } from "@/components/admin/AdminOrderModal";
import type { VoucherItem } from "@/types/voucher";
import type { GuideItem } from "@/types/guide";

// Views theo từng Tab nghiệp vụ
import AdminOverviewView from "@/components/admin/views/AdminOverviewView";
import AdminAnalyticsView from "@/components/admin/views/AdminAnalyticsView";
import AdminProductsView from "@/components/admin/views/AdminProductsView";
import AdminOrdersView from "@/components/admin/views/AdminOrdersView";
import AdminUsersView from "@/components/admin/views/AdminUsersView";
import AdminRolesView from "@/components/admin/views/AdminRolesView";
import AdminCategoriesView from "@/components/admin/views/AdminCategoriesView";
import AdminVouchersView from "@/components/admin/views/AdminVouchersView";
import AdminGuidesView from "@/components/admin/views/AdminGuidesView";
import AdminConversationsView from "@/components/admin/views/AdminConversationsView";
import AdminDeveloperView from "@/components/admin/views/AdminDeveloperView";
import AdminSettingsView from "@/components/admin/views/AdminSettingsView";
import AdminProfileView from "@/components/admin/views/AdminProfileView";

// Panel chuyên biệt
import ImportExportPanel from "@/components/admin/system/ImportExportPanel";
import AuditLogPanel from "@/components/admin/system/AuditLogPanel";

// Modal Popups dùng chung
import AdminProductModal from "@/components/admin/AdminProductModal";
import AdminProductDetailModal from "@/components/admin/AdminProductDetailModal";
import AdminVariantModal from "@/components/admin/AdminVariantModal";
import AdminOrderModal from "@/components/admin/AdminOrderModal";
import AdminCategoryModal from "@/components/admin/AdminCategoryModal";
import AdminCategoryHierarchyModal from "@/components/admin/AdminCategoryHierarchyModal";
import AdminVoucherModal from "@/components/admin/AdminVoucherModal";
import AdminVoucherDetailModal from "@/components/admin/AdminVoucherDetailModal";
import AdminGuideModal from "@/components/admin/AdminGuideModal";
import AdminGuideDetailModal from "@/components/admin/AdminGuideDetailModal";
import AdminDeleteModal from "@/components/admin/AdminDeleteModal";

const VALID_ADMIN_TASKS: AdminTaskKey[] = [
  "dashboard",
  "analytics",
  "products",
  "orders",
  "users",
  "roles",
  "categories",
  "vouchers",
  "guides",
  "conversations",
  "settings",
  "import-export",
  "audit-logs",
  "developer",
  "profile",
];

interface AdminDashboardProps {
  initialTask?: AdminTaskKey;
  initialSection?: string;
  initialProfileTab?: string;
}

export default function AdminDashboard({
  initialTask,
  initialSection,
  initialProfileTab,
}: AdminDashboardProps = {}) {
  const searchParams = useSearchParams();
  const { can, canViewTask } = useAdminPermissions();
  const [taskOverride, setTaskOverride] = useState<{
    search: string;
    task: AdminTaskKey;
  } | null>(null);
  const queryClient = useQueryClient();

  const currentSearch = searchParams.toString();
  const urlTask = searchParams.get("task") as AdminTaskKey | null;

  const requestedTask: AdminTaskKey =
    taskOverride && taskOverride.search === currentSearch
      ? taskOverride.task
      : urlTask && VALID_ADMIN_TASKS.includes(urlTask)
        ? urlTask
        : !currentSearch && initialTask && VALID_ADMIN_TASKS.includes(initialTask)
          ? initialTask
          : "dashboard";

  const activeTask: AdminTaskKey = canViewTask(requestedTask)
    ? requestedTask
    : VALID_ADMIN_TASKS.find((t) => canViewTask(t)) || "profile";

  const handleSelectTask = (task: AdminTaskKey) => {
    try {
      const url = new URL(window.location.href);
      const prevTask = url.searchParams.get("task") || "dashboard";
      if (task === "dashboard") {
        url.searchParams.delete("task");
      } else {
        url.searchParams.set("task", task);
      }
      if (task !== "settings") url.searchParams.delete("section");
      if (task !== "profile") url.searchParams.delete("ptab");
      setTaskOverride({ search: url.searchParams.toString(), task });
      if (prevTask !== task) {
        window.history.pushState(null, "", url.toString());
      } else {
        window.history.replaceState(null, "", url.toString());
      }
    } catch {
      setTaskOverride({ search: currentSearch, task });
    }
  };

  // Dữ liệu Entity chính lấy 100% từ Database (Không dùng mock/seed cứng)
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [guides, setGuides] = useState<GuideItem[]>([]);

  // =========================================================================
  // STATE ĐIỀU KHIỂN CÁC POPUP MODAL CHỨC NĂNG
  // =========================================================================
  // 1. Product Modal & Detail
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<ProductItem | null>(null);

  // 2. Variant Modal
  const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
  const [selectedProductForVariants, setSelectedProductForVariants] = useState<ProductItem | null>(null);

  // 3. Order Modal
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderItem | null>(null);

  // 4. Category Modal & Hierarchy
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isHierarchyModalOpen, setIsHierarchyModalOpen] = useState(false);
  const [hierarchyCategory, setHierarchyCategory] = useState<CategoryItem | null>(null);

  // 5. Voucher Modal & Detail
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<VoucherItem | null>(null);
  const [isVoucherDetailModalOpen, setIsVoucherDetailModalOpen] = useState(false);
  const [detailVoucher, setDetailVoucher] = useState<VoucherItem | null>(null);

  // 6. Guide Modal & Detail
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState<GuideItem | null>(null);
  const [isGuideDetailModalOpen, setIsGuideDetailModalOpen] = useState(false);
  const [detailGuide, setDetailGuide] = useState<GuideItem | null>(null);

  // 7. Delete Confirm Modal
  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    title: string;
    itemName: string;
    itemType: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    itemName: "",
    itemType: "",
    onConfirm: () => { },
  });

  // Tải dữ liệu thực từ database khi khởi tạo
  useEffect(() => {
    loadAdminDatabase();
  }, []);

  const loadAdminDatabase = async () => {
    try {
      // 1. Danh mục
      const catRes = await api.get<CategoryItem[]>("/api/categories").catch(() => null);
      if (catRes?.data && Array.isArray(catRes.data)) {
        setCategories(catRes.data);
      }

      // 2. Sản phẩm
      const prodRes = await api.get<any[]>("/api/products?limit=100").catch(() => null);
      if (prodRes?.data && Array.isArray(prodRes.data)) {
        const mappedProducts: ProductItem[] = prodRes.data.map((p) => ({
          id: p.id,
          categoryId: p.categoryId || "",
          categoryName: p.categoryName || "",
          name: p.name || "",
          description: p.description || "",
          usageInstruction: p.usageInstruction || "",
          isCombo: p.isCombo ?? false,
          price: p.price ?? 0,
          originalPrice: p.originalPrice,
          minPrice: p.minPrice ?? p.price ?? 0,
          maxPrice: p.maxPrice ?? p.price ?? 0,
          totalStock: p.totalStock ?? 100,
          rating: p.rating ?? 5.0,
          reviewCount: p.reviewCount ?? 0,
          imageUrl:
            p.imageUrl ||
            "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80",
          images: p.images || [],
          tag: p.tag || "Mới nhập",
          variants: (p.variants || []).map((v: any) => ({
            id: v.id || `var-${Math.random()}`,
            productId: v.productId || p.id,
            sku: v.sku || null,
            variantName: v.variantName || "Quy cách chuẩn",
            price: v.price || p.price || 0,
            originalPrice: v.originalPrice,
            stockQuantity: v.stockQuantity ?? 100,
          })),
        }));
        setProducts(mappedProducts);
      }

      // 3. Đơn hàng
      const orderRes = await api
        .get<{ items: any[] }>("/api/admin/orders?pageSize=100")
        .catch(() => api.get<{ items: any[] }>("/api/orders?pageSize=20").catch(() => null));
      if (orderRes?.data?.items && Array.isArray(orderRes.data.items)) {
        const mappedOrders: AdminOrderItem[] = orderRes.data.items.map((o: any) => ({
          id: o.id || `ord-${Math.random()}`,
          orderCode: o.orderCode || "ORD-0000",
          customer: o.customer || o.customerName || "Khách hàng",
          phone: o.customerPhone || o.phone || "0900000000",
          address: o.shippingAddress || o.shipAddress || "Việt Nam",
          product:
            o.itemsSummary ||
            (o.items?.length ? `${o.items.length} món vật tư` : "Đơn hàng vật tư nông nghiệp"),
          total: o.totalAmount || o.total || 0,
          paymentMethod: o.paymentMethod || "COD",
          paymentStatus: o.paymentStatus || "Chờ thanh toán",
          status: o.status || o.orderStatus || "Chờ xác nhận",
          date:
            o.createdAt ||
            (o.createOrder ? new Date(o.createOrder).toLocaleDateString("vi-VN") : "Hôm nay"),
          createdAt: o.createdAt || (o.createOrder ? new Date(o.createOrder).toISOString() : new Date().toISOString()),
          paidAt: o.paidAt || null,
          items: Array.isArray(o.items) ? o.items : [],
        }));
        setOrders(mappedOrders);
      }

      // 4. Voucher
      const voucherRes = await api
        .get<any[]>("/api/admin/vouchers")
        .catch(() => api.get<any[]>("/api/vouchers").catch(() => null));
      if (voucherRes?.data && Array.isArray(voucherRes.data)) {
        const mappedVouchers: VoucherItem[] = voucherRes.data.map((v) => ({
          id: v.id,
          code: v.code || "",
          title: v.title || v.code || "",
          description: v.description || "",
          discountType: v.discountType || "Percent",
          discountValue: v.discountValue || 0,
          minOrderValue: v.minOrderValue || 0,
          maxDiscountValue: v.maxDiscountValue || 0,
          startDate: v.startDate ? v.startDate.slice(0, 10) : "",
          endDate: v.endDate ? v.endDate.slice(0, 10) : "",
          isExpired: v.isExpired ?? false,
          badgeText: v.badgeText || (v.isExpired ? "Hết hạn" : "Đang chạy"),
        }));
        setVouchers(mappedVouchers);
      }

      // 5. Cẩm nang
      const guideRes = await api
        .get<any[]>("/api/admin/guides")
        .catch(() => api.get<any[]>("/api/guides").catch(() => null));
      if (guideRes?.data && Array.isArray(guideRes.data)) {
        const mappedGuides: GuideItem[] = guideRes.data.map((g) => ({
          id: g.id,
          title: g.title || "",
          summary: g.summary || "",
          content: g.content || "",
          category: g.category || "Kỹ thuật trồng",
          source: g.source || "Gardeners",
          imageUrl:
            g.imageUrl ||
            "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80",
          readMinutes: g.readMinutes || 5,
          difficulty: g.difficulty || "Dễ",
          tags: g.tags || ["Nông nghiệp"],
          isActive: g.isActive ?? true,
        }));
        setGuides(mappedGuides);
      }
    } catch {
      // Dữ liệu giữ nguyên rỗng [] nếu kết nối thất bại
    }
  };

  const deleteOnServer = async (endpoint: string, id: string): Promise<boolean> => {
    const isServerId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isServerId) return true;
    try {
      const res = await api.delete(endpoint);
      if (res.status >= 200 && res.status < 300) return true;
      showApiErrorModal(res.status, res.data, `DELETE ${endpoint}`);
      return false;
    } catch (err: any) {
      showApiErrorModal(err?.response?.status || 500, err?.response?.data, `DELETE ${endpoint}`);
      return false;
    }
  };

  /**
   * Ẩn mục khỏi danh sách ngay và hiển thị toast Undo đếm ngược 5 giây.
   * Chỉ gọi API xóa thật khi hết thời gian; nếu bấm Hoàn tác hoặc API lỗi sẽ khôi phục lại vị trí cũ.
   */
  const scheduleUndoableDelete = <T extends { id: string }>({
    item,
    setList,
    endpoint,
    queryKey,
    toastTitle,
    itemLabel,
  }: {
    item: T;
    setList: React.Dispatch<React.SetStateAction<T[]>>;
    endpoint: string;
    queryKey: string[];
    toastTitle: string;
    itemLabel: string;
  }) => {
    let originalIndex = -1;
    setList((prev) => {
      originalIndex = prev.findIndex((x) => x.id === item.id);
      return prev.filter((x) => x.id !== item.id);
    });
    setDeleteModalState((s) => ({ ...s, isOpen: false }));

    const restoreItem = () => {
      setList((prev) => {
        if (prev.some((x) => x.id === item.id)) return prev;
        const next = [...prev];
        const insertAt = originalIndex >= 0 && originalIndex <= next.length ? originalIndex : 0;
        next.splice(insertAt, 0, item);
        return next;
      });
    };

    toast.undo({
      title: toastTitle,
      description: `"${itemLabel}" sẽ bị xóa vĩnh viễn sau 5 giây.`,
      durationMs: 5000,
      undoSuccessMessage: `Đã khôi phục "${itemLabel}".`,
      onUndo: restoreItem,
      onCommit: async () => {
        const removed = await deleteOnServer(endpoint, item.id);
        if (removed) {
          queryClient.invalidateQueries({ queryKey });
        } else {
          restoreItem();
        }
      },
    });
  };

  // =========================================================================
  // CRUD HANDLERS SẢN PHẨM & BIẾN THỂ
  // =========================================================================
  const handleSaveProduct = async (prodData: Partial<ProductItem>) => {
    const isServerId =
      prodData.id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(prodData.id);

    if (isServerId) {
      const payload = {
        name: prodData.name,
        categoryId: prodData.categoryId || categories[0]?.id,
        description: prodData.description || "",
        usageInstruction: prodData.usageInstruction || "",
        isActive: true,
        imageUrl: prodData.imageUrl || prodData.images?.[0] || "",
        images: prodData.images || (prodData.imageUrl ? [prodData.imageUrl] : []),
      };
      const res = await api.put(`/api/admin/products/${prodData.id}`, payload);
      if (res.status >= 200 && res.status < 300) {
        setProducts((prev) =>
          prev.map((p) => (p.id === prodData.id ? ({ ...p, ...prodData } as ProductItem) : p))
        );
        queryClient.invalidateQueries({ queryKey: ["products"] });
        toast.success("Đã cập nhật", `Sản phẩm "${prodData.name}" đã được cập nhật thành công.`);
        setIsProductModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, `PUT /api/admin/products/${prodData.id}`);
      }
    } else {
      const catId = prodData.categoryId || categories[0]?.id;
      if (!catId) {
        toast.error("Chưa có danh mục", "Vui lòng tạo ít nhất một danh mục trước khi thêm sản phẩm.");
        return;
      }
      const initialPrice = prodData.price ?? 50000;
      const payload = {
        name: prodData.name || "Sản phẩm mới",
        categoryId: catId,
        description: prodData.description || "",
        usageInstruction: prodData.usageInstruction || "",
        isActive: true,
        imageUrl: prodData.imageUrl || prodData.images?.[0] || "",
        images: prodData.images || (prodData.imageUrl ? [prodData.imageUrl] : []),
        variants: prodData.variants?.map((v) => ({
          variantName: v.variantName || "Quy cách chuẩn",
          sku: v.sku,
          price: v.price ?? initialPrice,
          originalPrice: v.originalPrice ?? prodData.originalPrice,
          stockQuantity: v.stockQuantity ?? 100,
        })) || [
            {
              variantName: "Quy cách chuẩn",
              sku: `PRD-${Math.floor(1000 + Math.random() * 9000)}`,
              price: initialPrice,
              originalPrice: prodData.originalPrice || Math.round(initialPrice * 1.2),
              stockQuantity: 100,
            },
          ],
      };
      try {
        const res = await api.post("/api/admin/products", payload);
        if (res.status >= 200 && res.status < 300) {
          const created = res.data?.data;
          const serverVariants = Array.isArray(created?.productVariants) ? created.productVariants : null;
          const newProd: ProductItem = {
            id: created?.id || `p-${Date.now()}`,
            name: created?.name || prodData.name || "Sản phẩm mới",
            categoryId: catId,
            categoryName: categories.find((c) => c.id === catId)?.name || "Vật tư nông nghiệp",
            price: initialPrice,
            originalPrice: prodData.originalPrice,
            minPrice: initialPrice,
            maxPrice: initialPrice,
            totalStock: serverVariants
              ? serverVariants.reduce((sum: number, v: any) => sum + (v.stockQuantity ?? 0), 0)
              : 100,
            rating: 5.0,
            reviewCount: 0,
            isCombo: false,
            imageUrl:
              prodData.imageUrl ||
              "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80",
            images: prodData.images || [],
            tag: prodData.tag || "Mới nhập",
            variants: serverVariants
              ? serverVariants.map((v: any) => ({
                  id: v.id,
                  productId: created?.id,
                  sku: v.sku || v.sKU,
                  variantName: v.variantName,
                  price: v.price,
                  originalPrice: v.originalPrice,
                  stockQuantity: v.stockQuantity,
                }))
              : (payload.variants || []).map((v) => ({
                  id: `var-${Math.random()}`,
                  productId: created?.id || `p-${Date.now()}`,
                  sku: v.sku,
                  variantName: v.variantName,
                  price: v.price,
                  originalPrice: v.originalPrice,
                  stockQuantity: v.stockQuantity,
                })),
            description: prodData.description || "",
            usageInstruction: prodData.usageInstruction || "",
          };
          setProducts((prev) => [newProd, ...prev]);
          queryClient.invalidateQueries({ queryKey: ["products"] });
          toast.success("Tạo thành công", `Sản phẩm "${newProd.name}" đã được đưa lên hệ thống.`);
          setIsProductModalOpen(false);
        } else {
          showApiErrorModal(res.status, res.data, "POST /api/admin/products");
        }
      } catch (err: any) {
        toast.error("Lỗi tạo sản phẩm", err?.message || "Không thể kết nối máy chủ khi tạo sản phẩm.");
      }
    }
  };

  const handleDeleteProduct = (product: ProductItem) => {
    setDeleteModalState({
      isOpen: true,
      title: "Xóa sản phẩm vật tư",
      itemName: product.name,
      itemType: "sản phẩm",
      onConfirm: () => {
        scheduleUndoableDelete({
          item: product,
          setList: setProducts,
          endpoint: `/api/admin/products/${product.id}`,
          queryKey: ["products"],
          toastTitle: "Đã xóa sản phẩm",
          itemLabel: product.name,
        });
      },
    });
  };

  const handleOpenVariants = (product: ProductItem) => {
    setSelectedProductForVariants(product);
    setIsVariantModalOpen(true);
  };
  const GUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const handleSaveVariants = async (productId: string, newVariants: ProductVariantItem[]) => {
    const isServerId = GUID_REGEX.test(productId);
    if (isServerId) {
      // Gửi trực tiếp MẢNG (không bọc trong { variants: ... })
      const payload = newVariants.map((v) => ({
        id: v.id && GUID_REGEX.test(v.id) ? v.id : null,
        variantName: v.variantName,
        sku: v.sku || null,
        price: Number(v.price) || 0,
        originalPrice: v.originalPrice != null ? Number(v.originalPrice) : null,
        stockQuantity: Number(v.stockQuantity) || 0,
      }));

      const res = await api.put(`/api/admin/products/${productId}/variants`, payload);
      if (res.status >= 200 && res.status < 300) {
        setProducts((prev) =>
          prev.map((p) => {
            if (p.id === productId) {
              const minP = newVariants.length > 0 ? Math.min(...newVariants.map((v) => v.price)) : p.price;
              const maxP = newVariants.length > 0 ? Math.max(...newVariants.map((v) => v.price)) : p.price;
              const totalSt = newVariants.reduce((sum, v) => sum + v.stockQuantity, 0);
              return {
                ...p,
                variants: newVariants,
                minPrice: minP,
                maxPrice: maxP,
                price: minP,
                totalStock: totalSt,
              };
            }
            return p;
          })
        );
        queryClient.invalidateQueries({ queryKey: ["products"] });
        toast.success("Đã lưu biến thể", `Đã cập nhật ${newVariants.length} biến thể cho sản phẩm.`);
        setIsVariantModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, `PUT /api/admin/products/${productId}/variants`);
      }
    } else {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id === productId) {
            const minP = newVariants.length > 0 ? Math.min(...newVariants.map((v) => v.price)) : p.price;
            const maxP = newVariants.length > 0 ? Math.max(...newVariants.map((v) => v.price)) : p.price;
            const totalSt = newVariants.reduce((sum, v) => sum + v.stockQuantity, 0);
            return {
              ...p,
              variants: newVariants,
              minPrice: minP,
              maxPrice: maxP,
              price: minP,
              totalStock: totalSt,
            };
          }
          return p;
        })
      );
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Đã lưu biến thể", `Đã cập nhật ${newVariants.length} biến thể cho sản phẩm.`);
      setIsVariantModalOpen(false);
    }
  };

  // =========================================================================
  // CRUD HANDLERS ĐƠN HÀNG
  // =========================================================================
  const handleUpdateOrderStatus = async (orderId: string, newStatus: string, newPaymentStatus: string) => {
    const isServerId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId);
    if (isServerId) {
      const res = await api.put(`/api/admin/orders/${orderId}/status`, {
        orderStatus: newStatus,
        paymentStatus: newPaymentStatus,
      });
      if (res.status >= 200 && res.status < 300) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus, paymentStatus: newPaymentStatus } : o))
        );
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        toast.success("Cập nhật đơn hàng", `Đơn hàng đã được chuyển trạng thái sang "${newStatus}".`);
        setIsOrderModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, `PUT /api/admin/orders/${orderId}/status`);
      }
    } else {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus, paymentStatus: newPaymentStatus } : o))
      );
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Cập nhật đơn hàng", `Đơn hàng đã được chuyển trạng thái sang "${newStatus}".`);
      setIsOrderModalOpen(false);
    }
  };

  const handleDeleteOrder = (order: AdminOrderItem) => {
    setDeleteModalState({
      isOpen: true,
      title: "Hủy bỏ đơn hàng",
      itemName: `${order.orderCode} (${order.customer})`,
      itemType: "đơn hàng",
      onConfirm: () => {
        scheduleUndoableDelete({
          item: order,
          setList: setOrders,
          endpoint: `/api/admin/orders/${order.id}`,
          queryKey: ["orders"],
          toastTitle: "Đã xóa đơn hàng",
          itemLabel: order.orderCode,
        });
      },
    });
  };

  // =========================================================================
  // CRUD HANDLERS DANH MỤC
  // =========================================================================
  const handleSaveCategory = async (catData: Partial<CategoryItem>) => {
    const isServerId =
      catData.id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(catData.id);

    if (isServerId) {
      const res = await api.put(`/api/admin/categories/${catData.id}`, {
        name: catData.name,
        parentId: catData.parentId || null,
      });
      if (res.status >= 200 && res.status < 300) {
        setCategories((prev) =>
          prev.map((c) => (c.id === catData.id ? ({ ...c, ...catData } as CategoryItem) : c))
        );
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        toast.success("Đã cập nhật", `Danh mục "${catData.name}" đã được cập nhật.`);
        setIsCategoryModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, `PUT /api/admin/categories/${catData.id}`);
      }
    } else {
      const res = await api.post("/api/admin/categories", {
        name: catData.name || "Danh mục mới",
        parentId: catData.parentId || null,
      });
      if (res.status >= 200 && res.status < 300) {
        const created = res.data?.data;
        const newCat: CategoryItem = {
          id: created?.id || `cat-${Date.now()}`,
          name: catData.name || "Danh mục mới",
          parentId: catData.parentId || null,
        };
        setCategories((prev) => [...prev, newCat]);
        queryClient.invalidateQueries({ queryKey: ["categories"] });
        toast.success("Thêm thành công", `Đã thêm danh mục "${newCat.name}".`);
        setIsCategoryModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, "POST /api/admin/categories");
      }
    }
  };

  const handleDeleteCategory = (category: CategoryItem) => {
    setDeleteModalState({
      isOpen: true,
      title: "Xóa danh mục",
      itemName: category.name,
      itemType: "danh mục",
      onConfirm: () => {
        scheduleUndoableDelete({
          item: category,
          setList: setCategories,
          endpoint: `/api/admin/categories/${category.id}`,
          queryKey: ["categories"],
          toastTitle: "Đã xóa danh mục",
          itemLabel: category.name,
        });
      },
    });
  };

  // =========================================================================
  // CRUD HANDLERS VOUCHER
  // =========================================================================
  const handleSaveVoucher = async (voucherData: Partial<VoucherItem>) => {
    const isServerId =
      voucherData.id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(voucherData.id);

    const payload = {
      code: (voucherData.code || "GIFT").toUpperCase().trim(),
      discountType: voucherData.discountType || "Percent",
      discountValue: voucherData.discountValue || 10,
      minOrderValue: voucherData.minOrderValue || 0,
      maxDiscountValue: voucherData.maxDiscountValue || 0,
      startDate: voucherData.startDate
        ? new Date(voucherData.startDate).toISOString()
        : new Date().toISOString(),
      endDate: voucherData.endDate
        ? new Date(voucherData.endDate).toISOString()
        : new Date(Date.now() + 30 * 86400000).toISOString(),
      isExpired: voucherData.isExpired || false,
    };

    if (isServerId) {
      const res = await api.put(`/api/admin/vouchers/${voucherData.id}`, payload);
      if (res.status >= 200 && res.status < 300) {
        setVouchers((prev) =>
          prev.map((v) => (v.id === voucherData.id ? ({ ...v, ...voucherData } as VoucherItem) : v))
        );
        queryClient.invalidateQueries({ queryKey: ["vouchers"] });
        toast.success("Đã cập nhật", `Voucher ${payload.code} đã được cập nhật.`);
        setIsVoucherModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, `PUT /api/admin/vouchers/${voucherData.id}`);
      }
    } else {
      const res = await api.post("/api/admin/vouchers", payload);
      if (res.status >= 200 && res.status < 300) {
        const created = res.data?.data;
        const newV: VoucherItem = {
          id: created?.id || `v-${Date.now()}`,
          code: payload.code,
          title:
            voucherData.title ||
            `Giảm ${payload.discountValue}${payload.discountType === "Percent" ? "%" : "đ"}`,
          description: voucherData.description || `Đơn từ ${payload.minOrderValue.toLocaleString()}đ`,
          discountType: payload.discountType,
          discountValue: payload.discountValue,
          minOrderValue: payload.minOrderValue,
          maxDiscountValue: payload.maxDiscountValue,
          startDate: payload.startDate.slice(0, 10),
          endDate: payload.endDate.slice(0, 10),
          isExpired: payload.isExpired,
          badgeText: payload.isExpired ? "Hết hạn" : "Đang chạy",
        };
        setVouchers((prev) => [newV, ...prev]);
        queryClient.invalidateQueries({ queryKey: ["vouchers"] });
        toast.success("Thêm thành công", `Mã voucher "${newV.code}" đã được kích hoạt.`);
        setIsVoucherModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, "POST /api/admin/vouchers");
      }
    }
  };

  const handleDeleteVoucher = (voucher: VoucherItem) => {
    setDeleteModalState({
      isOpen: true,
      title: "Xóa mã giảm giá",
      itemName: voucher.code,
      itemType: "voucher",
      onConfirm: () => {
        scheduleUndoableDelete({
          item: voucher,
          setList: setVouchers,
          endpoint: `/api/admin/vouchers/${voucher.id}`,
          queryKey: ["vouchers"],
          toastTitle: "Đã xóa voucher",
          itemLabel: voucher.code,
        });
      },
    });
  };

  // =========================================================================
  // CRUD HANDLERS CẨM NANG
  // =========================================================================
  const handleSaveGuide = async (guideData: Partial<GuideItem>) => {
    const isServerId =
      guideData.id &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(guideData.id);

    const payload = {
      title: guideData.title || "Bài viết cẩm nang mới",
      content: guideData.content || guideData.summary || "",
      category: guideData.category || "Kỹ thuật trồng",
      source: guideData.source || "Gardeners",
      isActive: true,
    };

    if (isServerId) {
      const res = await api.put(`/api/admin/guides/${guideData.id}`, payload);
      if (res.status >= 200 && res.status < 300) {
        setGuides((prev) =>
          prev.map((g) => (g.id === guideData.id ? ({ ...g, ...guideData } as GuideItem) : g))
        );
        queryClient.invalidateQueries({ queryKey: ["guides"] });
        toast.success("Đã cập nhật", `Bài viết "${guideData.title}" đã được lưu.`);
        setIsGuideModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, `PUT /api/admin/guides/${guideData.id}`);
      }
    } else {
      const res = await api.post("/api/admin/guides", payload);
      if (res.status >= 200 && res.status < 300) {
        const created = res.data?.data;
        const newG: GuideItem = {
          id: created?.id || `g-${Date.now()}`,
          title: payload.title,
          summary: guideData.summary || "",
          content: payload.content,
          category: payload.category,
          source: payload.source,
          imageUrl:
            guideData.imageUrl ||
            "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80",
          readMinutes: guideData.readMinutes || 5,
          difficulty: guideData.difficulty || "Dễ",
          tags: guideData.tags || ["Nông nghiệp"],
          isActive: true,
        };
        setGuides((prev) => [newG, ...prev]);
        queryClient.invalidateQueries({ queryKey: ["guides"] });
        toast.success("Thêm thành công", `Đã xuất bản bài viết "${newG.title}".`);
        setIsGuideModalOpen(false);
      } else {
        showApiErrorModal(res.status, res.data, "POST /api/admin/guides");
      }
    }
  };

  const handleDeleteGuide = (guide: GuideItem) => {
    setDeleteModalState({
      isOpen: true,
      title: "Xóa bài viết cẩm nang",
      itemName: guide.title,
      itemType: "bài viết",
      onConfirm: () => {
        scheduleUndoableDelete({
          item: guide,
          setList: setGuides,
          endpoint: `/api/admin/guides/${guide.id}`,
          queryKey: ["guides"],
          toastTitle: "Đã xóa bài viết",
          itemLabel: guide.title,
        });
      },
    });
  };

  return (
    <AdminLayout activeTask={activeTask} onSelectTask={handleSelectTask}>
      {/* 1. VIEW TỔNG QUAN */}
      {activeTask === "dashboard" && (
        <AdminOverviewView
          productsCount={products.length}
          categoriesCount={categories.length}
          ordersCount={orders.length}
          vouchersCount={vouchers.length}
          products={products}
          categories={categories}
          orders={orders}
          vouchers={vouchers}
          onNavigate={(task) => handleSelectTask(task as AdminTaskKey)}
        />
      )}

      {/* 1.1 VIEW BÁO CÁO & THỐNG KÊ CHUYÊN SÂU */}
      {activeTask === "analytics" && (
        <AdminAnalyticsView
          productsCount={products.length}
          categoriesCount={categories.length}
          ordersCount={orders.length}
          vouchersCount={vouchers.length}
          products={products}
          categories={categories}
          orders={orders}
          vouchers={vouchers}
          onNavigate={(task) => handleSelectTask(task as AdminTaskKey)}
        />
      )}

      {/* 2. VIEW SẢN PHẨM & BIẾN THỂ */}
      {activeTask === "products" && (
        <AdminProductsView
          products={products}
          categories={categories}
          onOpenCreate={() => {
            setEditingProduct(null);
            setIsProductModalOpen(true);
          }}
          onOpenDetail={(product) => {
            setDetailProduct(product);
            setIsDetailModalOpen(true);
          }}
          onOpenEdit={(product) => {
            setEditingProduct(product);
            setIsProductModalOpen(true);
          }}
          onOpenVariants={handleOpenVariants}
          onDelete={handleDeleteProduct}
        />
      )}

      {/* 3. VIEW ĐƠN HÀNG */}
      {activeTask === "orders" && (
        <AdminOrdersView
          orders={orders}
          onOpenDetail={(order) => {
            setSelectedOrder(order);
            setIsOrderModalOpen(true);
          }}
          onOpenEdit={(order) => {
            setSelectedOrder(order);
            setIsOrderModalOpen(true);
          }}
          onDelete={handleDeleteOrder}
        />
      )}

      {/* 3B. VIEW QUẢN LÝ KHÁCH HÀNG */}
      {activeTask === "users" && <AdminUsersView />}

      {/* 3C. VIEW PHÂN QUYỀN & VAI TRÒ */}
      {activeTask === "roles" && <AdminRolesView />}

      {/* 4. VIEW DANH MỤC */}
      {activeTask === "categories" && (
        <AdminCategoriesView
          categories={categories}
          onOpenCreate={() => {
            setEditingCategory(null);
            setIsCategoryModalOpen(true);
          }}
          onOpenEdit={(cat) => {
            setEditingCategory(cat);
            setIsCategoryModalOpen(true);
          }}
          onOpenHierarchy={(cat) => {
            setHierarchyCategory(cat);
            setIsHierarchyModalOpen(true);
          }}
          onDelete={handleDeleteCategory}
        />
      )}

      {/* 5. VIEW VOUCHER & KHUYẾN MÃI */}
      {activeTask === "vouchers" && (
        <AdminVouchersView
          vouchers={vouchers}
          onOpenCreate={() => {
            setEditingVoucher(null);
            setIsVoucherModalOpen(true);
          }}
          onOpenDetail={(v) => {
            setDetailVoucher(v);
            setIsVoucherDetailModalOpen(true);
          }}
          onOpenEdit={(v) => {
            setEditingVoucher(v);
            setIsVoucherModalOpen(true);
          }}
          onDelete={handleDeleteVoucher}
        />
      )}

      {/* 6. VIEW CẨM NANG LÀM VƯỜN */}
      {activeTask === "guides" && (
        <AdminGuidesView
          guides={guides}
          onOpenCreate={() => {
            setEditingGuide(null);
            setIsGuideModalOpen(true);
          }}
          onOpenDetail={(g) => {
            setDetailGuide(g);
            setIsGuideDetailModalOpen(true);
          }}
          onOpenEdit={(g) => {
            setEditingGuide(g);
            setIsGuideModalOpen(true);
          }}
          onDelete={handleDeleteGuide}
        />
      )}

      {/* 6B. VIEW THEO DÕI HỘI THOẠI CHATBOT */}
      {activeTask === "conversations" && <AdminConversationsView />}

      {/* 6C. VIEW NHÀ PHÁT TRIỂN (PUBLIC API) */}
      {activeTask === "developer" && <AdminDeveloperView />}

      {/* 7. VIEW CẤU HÌNH HỆ THỐNG */}
      {activeTask === "settings" && <AdminSettingsView initialSection={initialSection} />}

      {/* 8. NHẬP / XUẤT DỮ LIỆU */}
      {activeTask === "import-export" && (
        <div className="animate-in fade-in duration-300">
          <ImportExportPanel />
        </div>
      )}

      {/* 9. NHẬT KÝ HỆ THỐNG */}
      {activeTask === "audit-logs" && (
        <div className="animate-in fade-in duration-300">
          <AuditLogPanel />
        </div>
      )}

      {/* 10. HỒ SƠ QUẢN TRỊ VIÊN */}
      {activeTask === "profile" && (
        <div className="animate-in fade-in duration-300">
          <AdminProfileView initialTab={initialProfileTab} />
        </div>
      )}

      {/* ========================================================================= */}
      {/* TẬP HỢP TẤT CẢ CÁC MODAL POPUP QUẢN LÝ DÙNG CHUNG                       */}
      {/* ========================================================================= */}
      {/* 1. Modal Thêm / Sửa Sản phẩm */}
      <AdminProductModal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        onSave={handleSaveProduct}
        initialData={editingProduct}
        categories={categories}
      />

      {/* 1.1. Modal Xem chi tiết Sản phẩm (Icon Eye) */}
      <AdminProductDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setDetailProduct(null);
        }}
        onEdit={
          can("products.manage")
            ? (prod) => {
              setEditingProduct(prod);
              setIsProductModalOpen(true);
            }
            : undefined
        }
        product={detailProduct}
      />

      {/* 2. Modal Quản lý Biến thể (Product & ProductVariant chung) */}
      <AdminVariantModal
        isOpen={isVariantModalOpen}
        onClose={() => {
          setIsVariantModalOpen(false);
          setSelectedProductForVariants(null);
        }}
        product={selectedProductForVariants}
        onSaveVariants={handleSaveVariants}
      />

      {/* 3. Modal Chi tiết & Đổi trạng thái Đơn hàng */}
      <AdminOrderModal
        isOpen={isOrderModalOpen}
        onClose={() => {
          setIsOrderModalOpen(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onUpdateStatus={handleUpdateOrderStatus}
      />

      {/* 4. Modal Thêm / Sửa Danh mục */}
      <AdminCategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
        initialData={editingCategory}
        mainCategories={categories.filter((c) => !c.parentId)}
      />

      {/* 4.1. Modal Cây cấu trúc phân cấp danh mục (Tree structure) */}
      <AdminCategoryHierarchyModal
        isOpen={isHierarchyModalOpen}
        onClose={() => {
          setIsHierarchyModalOpen(false);
          setHierarchyCategory(null);
        }}
        category={hierarchyCategory}
        allCategories={categories}
        onSelectCategory={(cat) => setHierarchyCategory(cat)}
      />

      {/* 5. Modal Thêm / Sửa Voucher */}
      <AdminVoucherModal
        isOpen={isVoucherModalOpen}
        onClose={() => setIsVoucherModalOpen(false)}
        onSave={handleSaveVoucher}
        initialData={editingVoucher}
      />

      {/* 5.1. Modal Xem chi tiết Voucher */}
      <AdminVoucherDetailModal
        isOpen={isVoucherDetailModalOpen}
        onClose={() => {
          setIsVoucherDetailModalOpen(false);
          setDetailVoucher(null);
        }}
        onEdit={(vouch) => {
          setEditingVoucher(vouch);
          setIsVoucherModalOpen(true);
        }}
        voucher={detailVoucher}
      />

      {/* 6. Modal Thêm / Sửa Cẩm nang làm vườn */}
      <AdminGuideModal
        isOpen={isGuideModalOpen}
        onClose={() => setIsGuideModalOpen(false)}
        onSave={handleSaveGuide}
        initialData={editingGuide}
      />

      {/* 6.1. Modal Xem chi tiết Cẩm nang */}
      <AdminGuideDetailModal
        isOpen={isGuideDetailModalOpen}
        onClose={() => {
          setIsGuideDetailModalOpen(false);
          setDetailGuide(null);
        }}
        onEdit={(g) => {
          setEditingGuide(g);
          setIsGuideModalOpen(true);
        }}
        guide={detailGuide}
      />

      {/* 7. Modal Xác nhận xóa an toàn dùng chung */}
      <AdminDeleteModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState((s) => ({ ...s, isOpen: false }))}
        onConfirm={deleteModalState.onConfirm}
        title={deleteModalState.title}
        itemName={deleteModalState.itemName}
        itemType={deleteModalState.itemType}
      />
    </AdminLayout>
  );
}
