"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  TicketPercent,
  Truck,
  Copy,
  Check,
  Clock,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { VoucherItem } from "@/types";
import { toast } from "@/components/ui/Toast";
import { useCurrencyStore, useFormatPrice } from "@/stores/useCurrencyStore";

export interface VoucherCardProps {
  voucher: VoucherItem;
}

export default function VoucherCard({ voucher }: VoucherCardProps) {
  const [copied, setCopied] = useState(false);
  const formatPrice = useFormatPrice();
  const currency = useCurrencyStore((s) => s.currency);

  const isFreeShip = voucher.discountType.toLowerCase() === "freeship";
  const isPercent = voucher.discountType.toLowerCase() === "percent";

  const handleCopy = () => {
    navigator.clipboard.writeText(voucher.code);
    setCopied(true);
    toast.success(
      "Đã lưu mã ưu đãi!",
      `Mã ${voucher.code} đã được sao chép vào khay nhớ tạm.`
    );
    setTimeout(() => setCopied(false), 2500);
  };

  const formattedExpiry = new Date(voucher.endDate).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <article
      style={{ containerType: "inline-size" }}
      className="@container relative bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs hover:shadow-md hover:border-emerald-500/40 transition-all overflow-hidden flex flex-col justify-between"
    >
      {/* Top Colored Accent Strip */}
      <div
        className={`p-5 border-b border-dashed border-zinc-200 dark:border-zinc-800 ${
          isFreeShip
            ? "bg-gradient-to-br from-teal-50/90 via-cyan-50/50 to-white dark:from-teal-950/40 dark:via-zinc-900 dark:to-zinc-900"
            : "bg-gradient-to-br from-emerald-50/90 via-green-50/50 to-white dark:from-emerald-950/40 dark:via-zinc-900 dark:to-zinc-900"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
                isFreeShip
                  ? "bg-teal-600 text-white"
                  : "bg-emerald-600 text-white"
              }`}
            >
              {isFreeShip ? (
                <Truck className="w-6 h-6" />
              ) : (
                <TicketPercent className="w-6 h-6" />
              )}
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                  isFreeShip
                    ? "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                {voucher.badgeText || (isFreeShip ? "Freeship" : "Mã giảm giá")}
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100 mt-1 leading-snug">
                {voucher.title}
              </h2>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400 block leading-none">
              {isPercent
                ? `-${voucher.discountValue}%`
                : currency === "usd"
                ? `-${formatPrice(voucher.discountValue)}`
                : `-${(voucher.discountValue / 1000).toFixed(0)}K`}
            </span>
            <span className="text-[10px] text-zinc-400 font-semibold">
              Tối đa{" "}
              {currency === "usd"
                ? formatPrice(voucher.maxDiscountValue)
                : `${(voucher.maxDiscountValue / 1000).toFixed(0)}K`}
            </span>
          </div>
        </div>

        <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-3 leading-relaxed">
          {voucher.description}
        </p>
      </div>

      {/* Bottom Ticket Footer */}
      <div className="p-4 sm:p-5 space-y-3.5 bg-white dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>
            Đơn tối thiểu:{" "}
            <strong className="text-zinc-800 dark:text-zinc-200">
              {formatPrice(voucher.minOrderValue)}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
            <Clock className="w-3.5 h-3.5" />
            HSD: {formattedExpiry}
          </span>
        </div>

        {/* Code Pill & Independent Action Controls */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-dashed border-zinc-300 dark:border-zinc-700 font-mono text-xs font-black tracking-wider text-zinc-900 dark:text-zinc-100 select-all">
            {voucher.code}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={voucher.isExpired}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                copied
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs"
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Đã lưu mã</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép</span>
                </>
              )}
            </button>

            <Link
              href="/products"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 transition-colors"
              title="Mua sắm với mã này"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dùng ngay</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

