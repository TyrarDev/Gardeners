"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  Undo2,
  ShoppingBag,
  ShieldCheck,
} from "lucide-react";
import {
  PageHeroBanner,
  FilterToolbar,
  FilterTabOption,
  KeysetPagination,
  toast,
} from "@/components/ui";
import { OrderCard, OrderDetailModal, ReturnRefundModal, CancelOrderModal } from "@/components/orders";
import { cleanOrderProductName, cleanOrderSummary } from "@/components/orders/OrderCard";
import {
  useOrdersQuery,
  useUpdateOrderStatusMutation,
} from "@/hooks/useOrdersQuery";
import { useCartStore } from "@/stores/useCartStore";
import { OrderItem, ProductItem } from "@/types";

type OrderFilterTab =
  | "all"
  | "Chờ xác nhận"
  | "Đang giao"
  | "Hoàn thành"
  | "Đã hủy"
  | "Trả hàng / Hoàn tiền";

const ORDER_TABS: FilterTabOption<OrderFilterTab>[] = [
  { id: "all", label: "Tất cả đơn" },
  {
    id: "Chờ xác nhận",
    label: "Chờ xác nhận",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  {
    id: "Đang giao",
    label: "Đang vận chuyển",
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  {
    id: "Hoàn thành",
    label: "Hoàn thành",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  {
    id: "Đã hủy",
    label: "Đã hủy",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
  {
    id: "Trả hàng / Hoàn tiền",
    label: "Trả hàng / Hoàn tiền",
    icon: <Undo2 className="w-3.5 h-3.5" />,
  },
];

export default function OrdersPage({ initialTab }: { initialTab?: string } = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tabOverride, setTabOverride] = useState<{
    search: string;
    tab: OrderFilterTab;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cursor, setCursor] = useState<string | null>(null);
  const [backward, setBackward] = useState<boolean>(false);
  const [pageSize, setPageSize] = useState<number>(4);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [returnRefundOrder, setReturnRefundOrder] = useState<OrderItem | null>(null);
  const [cancelOrderTarget, setCancelOrderTarget] = useState<OrderItem | null>(null);

  const isValidOrderTab = (k: string | null | undefined): k is OrderFilterTab =>
    Boolean(k && ORDER_TABS.some((t) => t.id === k));

  const currentSearch = searchParams.toString();
  const urlTab = searchParams.get("tab");

  const activeTab: OrderFilterTab =
    tabOverride && tabOverride.search === currentSearch
      ? tabOverride.tab
      : isValidOrderTab(urlTab)
      ? urlTab
      : !currentSearch && isValidOrderTab(initialTab)
      ? initialTab
      : "all";

  const { data, isLoading } = useOrdersQuery({
    cursor,
    pageSize,
    backward,
    status: activeTab,
    keyword: searchQuery,
  });

  const updateStatusMutation = useUpdateOrderStatusMutation();

  const orders = data?.items || [];
  const totalCount = data?.totalCount ?? orders.length;

  const handleTabChange = (tab: OrderFilterTab) => {
    setCursor(null);
    setBackward(false);
    try {
      const url = new URL(window.location.href);
      if (tab === "all") {
        url.searchParams.delete("tab");
      } else {
        url.searchParams.set("tab", tab);
      }
      setTabOverride({ search: url.searchParams.toString(), tab });
      window.history.replaceState(null, "", url.toString());
    } catch {
      setTabOverride({ search: currentSearch, tab });
    }
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    setCursor(null);
    setBackward(false);
  };

  const handleUpdateStatus = (orderId: string, newStatus: string, reason?: string) => {
    updateStatusMutation.mutate(
      { orderId, orderStatus: newStatus, reason },
      {
        onSuccess: (res) => {
          if (newStatus === "Trả hàng / Hoàn tiền") {
            setReturnRefundOrder(null);
            toast.success(
              "Đã gửi yêu cầu Trả hàng / Hoàn tiền",
              "Quản trị viên đã tiếp nhận yêu cầu và sẽ kiểm tra phản hồi sớm nhất."
            );
          } else if (newStatus === "Đã hủy") {
            setCancelOrderTarget(null);
            toast.success(
              "Đã hủy đơn hàng",
              res.message || "Đơn hàng đã được hủy theo yêu cầu của bạn."
            );
          } else {
            toast.success(
              "Cập nhật đơn hàng thành công",
              res.message || `Trạng thái đơn hàng đã chuyển sang "${newStatus}".`
            );
          }
        },
      }
    );
  };

  const handleReorder = (order: OrderItem) => {
    const addItem = useCartStore.getState().addItem;
    if (order.items && order.items.length > 0) {
      order.items.forEach((item, index) => {
        const prodId = `${order.id}-item-${index}`;
        const variantObj = {
          id: `${order.id}-var-${index}`,
          productId: prodId,
          variantName: item.variantName,
          price: item.unitPrice,
          stockQuantity: 99,
        };
        const cleanName = cleanOrderProductName(item.productName);
        const mockProd: ProductItem = {
          id: prodId,
          name: cleanName,
          description: item.variantName,
          usageInstruction: "",
          isCombo: false,
          price: item.unitPrice,
          minPrice: item.unitPrice,
          maxPrice: item.unitPrice,
          totalStock: 99,
          rating: 5,
          reviewCount: 1,
          imageUrl: item.imageUrl,
          categoryId: "reorder",
          categoryName: "Mua lại",
          variants: [variantObj],
        };
        addItem(mockProd, variantObj, item.quantity);
      });
    } else {
      const cleanSummary = cleanOrderSummary(order.itemsSummary);
      const mockProd: ProductItem = {
        id: `${order.id}-summary`,
        name: cleanSummary,
        description: cleanSummary,
        usageInstruction: "",
        isCombo: true,
        price: order.totalAmount,
        minPrice: order.totalAmount,
        maxPrice: order.totalAmount,
        totalStock: 99,
        rating: 5,
        reviewCount: 1,
        imageUrl:
          "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&auto=format&fit=crop&q=80",
        categoryId: "reorder",
        categoryName: "Mua lại",
        variants: [],
      };
      addItem(mockProd, null, 1);
    }

    toast.success(
      "Đã thêm lại vào giỏ hàng",
      `Các vật tư trong đơn #${order.orderCode} đã sẵn sàng trong giỏ hàng.`
    );
    router.push("/cart");
  };

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      <PageHeroBanner
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Tài khoản", href: "/profile" },
          { label: "Đơn mua của tôi" },
        ]}
        badgeIcon={<Package className="w-3.5 h-3.5" />}
        badgeText="Quản Lý Lịch Sử & Tiến Độ Giao Vận"
        title="Đơn Mua Của Tôi"
        description="Theo dõi thời gian thực lộ trình đóng gói hạt giống, kiểm định cây trồng, hóa đơn điện tử và đặt mua lại nhanh chóng."
        stats={[
          {
            label: "Tổng đơn ghi nhận",
            value: `${totalCount} Đơn hàng`,
            accent: "default",
          },
          {
            label: "Bảo hành vận chuyển",
            value: (
              <>
                <ShieldCheck className="w-3.5 h-3.5" /> 1 Đổi 1 Toàn Quốc
              </>
            ),
            accent: "emerald",
          },
        ]}
      />

      <main className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-8 space-y-6">
        <FilterToolbar
          tabs={ORDER_TABS}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Tìm theo mã đơn (VD: INV-2026), tên hạt giống, địa chỉ..."
        />

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-6 animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-base font-extrabold text-zinc-900 dark:text-zinc-100">
              Chưa có đơn hàng nào khớp bộ lọc
            </h2>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Không tìm thấy đơn hàng ở trạng thái hoặc từ khóa này. Hãy thử chuyển sang mục
              &ldquo;Tất cả đơn&rdquo; hoặc khám phá gian hàng vật tư nông nghiệp.
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              {(activeTab !== "all" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    handleTabChange("all");
                    handleSearchChange("");
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Xem tất cả đơn
                </button>
              )}
              <Link
                href="/products"
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs transition-colors"
              >
                Khám phá Gian hàng
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onViewDetail={setSelectedOrder}
                onReorder={handleReorder}
                onReturnRefund={setReturnRefundOrder}
                onRequestCancel={setCancelOrderTarget}
                onUpdateStatus={handleUpdateStatus}
                isUpdating={updateStatusMutation.isPending}
              />
            ))}

            <KeysetPagination
              hasNextPage={Boolean(data?.hasNextPage)}
              hasPreviousPage={Boolean(data?.hasPreviousPage)}
              onNextPage={() => {
                if (data?.nextCursor) {
                  setCursor(data.nextCursor);
                  setBackward(false);
                }
              }}
              onPreviousPage={() => {
                if (data?.previousCursor) {
                  setCursor(data.previousCursor);
                  setBackward(true);
                }
              }}
              pageSize={pageSize}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCursor(null);
                setBackward(false);
              }}
              pageSizeOptions={[3, 4, 6, 10]}
              totalCount={totalCount}
              itemCount={orders.length}
              itemName="đơn hàng"
              isLoading={isLoading}
            />
          </div>
        )}
      </main>

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onReorder={handleReorder}
        onReturnRefund={setReturnRefundOrder}
      />

      <ReturnRefundModal
        order={returnRefundOrder}
        isSubmitting={updateStatusMutation.isPending}
        onClose={() => setReturnRefundOrder(null)}
        onSubmit={(orderId, reason) =>
          handleUpdateStatus(orderId, "Trả hàng / Hoàn tiền", reason)
        }
      />

      <CancelOrderModal
        order={cancelOrderTarget}
        isSubmitting={updateStatusMutation.isPending}
        onClose={() => setCancelOrderTarget(null)}
        onSubmit={(orderId, reason) =>
          handleUpdateStatus(orderId, "Đã hủy", reason)
        }
      />
    </div>
  );
}
