"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingBag,
  Clock,
  User,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Save,
  Printer,
  FileText,
} from "lucide-react";
import Select from "@/components/ui/Select";
import { printAdminShippingSlip, printCustomerInvoice } from "@/lib/invoicePrint";
import { useAdminPermissions } from "@/lib/permissions";

export interface AdminOrderItem {
  id: string;
  orderCode: string;
  customer: string;
  phone: string;
  address: string;
  product: string;
  total: number;
  shipFee?: number;
  discount?: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  date: string;
  createdAt?: string;
  paidAt?: string | null;
  items?: Array<{
    productId: string;
    productName: string;
    variantName?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}

interface AdminOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: AdminOrderItem | null;
  onUpdateStatus: (orderId: string, newStatus: string, newPaymentStatus: string) => void;
}

const ORDER_STATUSES = [
  "Chờ xác nhận",
  "Đang đóng gói",
  "Đang giao",
  "Hoàn thành",
  "Trả hàng / Hoàn tiền",
  "Đã hoàn tiền",
  "Đã hủy",
];

const PAYMENT_STATUSES = [
  "Chờ thanh toán",
  "Đã thanh toán",
  "Chờ hoàn tiền",
  "Đã hoàn tiền",
];

export default function AdminOrderModal({
  isOpen,
  onClose,
  order,
  onUpdateStatus,
}: AdminOrderModalProps) {
  const { can } = useAdminPermissions();
  const canManageOrders = can("orders.manage");
  const [selectedStatus, setSelectedStatus] = useState("Chờ xác nhận");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState("Chờ thanh toán");

  useEffect(() => {
    if (order) {
      setSelectedStatus(order.status);
      setSelectedPaymentStatus(order.paymentStatus || "Đã thanh toán");
    }
  }, [order, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!order) return null;

  const handleSave = () => {
    onUpdateStatus(order.id, selectedStatus, selectedPaymentStatus);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 sm:p-7 z-10 select-none text-zinc-900 dark:text-zinc-100 max-h-[92vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                    <span>Đơn hàng {order.orderCode}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {order.status}
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Thời gian đặt: {order.date}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              {/* Thông tin khách hàng & Vận chuyển */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
                <div className="space-y-1.5">
                  <p className="font-bold text-zinc-400 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>Người nhận hàng</span>
                  </p>
                  <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                    {order.customer}
                  </p>
                  <p className="text-zinc-600 dark:text-zinc-300 font-mono">
                    Điện thoại: {order.phone}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-bold text-zinc-400 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Địa chỉ giao hàng</span>
                  </p>
                  <p className="text-zinc-700 dark:text-zinc-200 leading-relaxed">
                    {order.address || "Chung cư Sunrise City, Quận 7, TP. Hồ Chí Minh"}
                  </p>
                </div>
              </div>

              {/* Chi tiết vật tư đặt mua */}
              <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                <p className="font-bold text-zinc-500 uppercase tracking-wider text-[11px]">
                  Danh sách sản phẩm trong đơn
                </p>
                <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">
                      {order.product}
                    </p>
                    <span className="text-[11px] text-zinc-500 font-mono">
                      Quy cách tiêu chuẩn • SL: 1
                    </span>
                  </div>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    {order.total.toLocaleString("vi-VN")}₫
                  </span>
                </div>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex justify-between items-center text-sm font-bold">
                  <span className="text-zinc-700 dark:text-zinc-300">Tổng thanh toán:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 text-base">
                    {order.total.toLocaleString("vi-VN")}₫
                  </span>
                </div>
              </div>

              {/* CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG & THANH TOÁN */}
              {canManageOrders && (
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 space-y-3.5">
                  <p className="font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider text-[11px]">
                    Cập nhật tiến trình đơn hàng
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                    <div className="space-y-2">
                      <label className="block font-bold text-zinc-700 dark:text-zinc-300">
                        Trạng thái đơn hàng
                      </label>
                      <Select
                        value={selectedStatus}
                        onChange={(val) => setSelectedStatus(String(val))}
                        options={ORDER_STATUSES}
                        size="md"
                        searchable={false}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block font-bold text-zinc-700 dark:text-zinc-300">
                        Trạng thái thanh toán
                      </label>
                      <Select
                        value={selectedPaymentStatus}
                        onChange={(val) => setSelectedPaymentStatus(String(val))}
                        options={PAYMENT_STATUSES}
                        size="md"
                        searchable={false}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      printAdminShippingSlip({
                        orderCode: order.orderCode,
                        createdAt: order.createdAt || order.date,
                        customerName: order.customer,
                        customerPhone: order.phone,
                        shippingAddress: order.address,
                        paymentMethod: order.paymentMethod,
                        paymentStatus: selectedPaymentStatus || order.paymentStatus,
                        orderStatus: selectedStatus || order.status,
                        shipFee: order.shipFee,
                        discount: order.discount,
                        totalAmount: order.total,
                        items:
                          order.items && order.items.length > 0
                            ? order.items
                            : [
                                {
                                  productName: order.product || "Vật tư nông nghiệp",
                                  quantity: 1,
                                  unitPrice: order.total,
                                  totalPrice: order.total,
                                },
                              ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>In phiếu giao hàng</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      printCustomerInvoice({
                        orderCode: order.orderCode,
                        createdAt: order.createdAt || order.date,
                        customerName: order.customer,
                        customerPhone: order.phone,
                        shippingAddress: order.address,
                        paymentMethod: order.paymentMethod,
                        paymentStatus: selectedPaymentStatus || order.paymentStatus,
                        orderStatus: selectedStatus || order.status,
                        shipFee: order.shipFee,
                        discount: order.discount,
                        totalAmount: order.total,
                        items:
                          order.items && order.items.length > 0
                            ? order.items
                            : [
                                {
                                  productName: order.product || "Vật tư nông nghiệp",
                                  quantity: 1,
                                  unitPrice: order.total,
                                  totalPrice: order.total,
                                },
                              ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Xuất hóa đơn PDF</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>
                  {canManageOrders && (
                    <button
                      type="button"
                      onClick={handleSave}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-md shadow-emerald-700/30 transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>Cập nhật đơn hàng</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

