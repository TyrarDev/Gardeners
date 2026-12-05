"use client";

import React, { useState } from "react";
import { Ticket, CheckCircle2, AlertCircle, Loader2, Copy } from "lucide-react";
import api from "@/lib/api";
import { VoucherItem, ApiResponseObject } from "@/types";
import { FALLBACK_VOUCHERS } from "@/hooks/useVouchersQuery";
import { toast } from "@/components/ui/Toast";
import { useFormatPrice } from "@/stores/useCurrencyStore";

export default function VoucherCheckerBar() {
  const formatPrice = useFormatPrice();
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [checkedVoucher, setCheckedVoucher] = useState<VoucherItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCheckVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;

    setChecking(true);
    setErrorMsg(null);
    setCheckedVoucher(null);

    try {
      const res = await api.get<ApiResponseObject<VoucherItem>>(
        `/api/vouchers/${encodeURIComponent(clean)}`
      );
      if (res.status === 200 && res.data?.data) {
        setCheckedVoucher(res.data.data);
        setChecking(false);
        return;
      }
    } catch {
      // Fallback check against local list
    }

    const found = FALLBACK_VOUCHERS.find((v) => v.code.toUpperCase() === clean);
    if (found) {
      setCheckedVoucher(found);
    } else {
      setErrorMsg(
        `Mã "${clean}" không tồn tại hoặc đã hết lượt sử dụng. Hãy thử mã GARDEN10 hoặc FREESHIP30.`
      );
    }
    setChecking(false);
  };

  return (
    <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-green-900 text-white rounded-3xl p-5 sm:p-6 shadow-md space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-extrabold uppercase tracking-wider">
            <Ticket className="w-4 h-4" />
            <span>Kiểm tra hiệu lực mã ưu đãi</span>
          </div>
          <h2 className="text-base sm:text-lg font-black">
            Bạn có mã Voucher từ đối tác hoặc sự kiện Gardeners?
          </h2>
          <p className="text-xs text-emerald-100/80">
            Nhập mã bên dưới để tra cứu mức giảm, điều kiện đơn tối thiểu và thời hạn áp dụng.
          </p>
        </div>

        <form
          onSubmit={handleCheckVoucher}
          className="flex items-center gap-2 w-full md:w-auto shrink-0"
        >
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="VD: GARDEN10, FREESHIP30..."
            className="w-full md:w-64 px-4 py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-mono font-bold text-white placeholder:text-emerald-200/60 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
          <button
            type="submit"
            disabled={checking || !code.trim()}
            className="px-5 py-2.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-zinc-950 text-xs sm:text-sm font-black transition-all cursor-pointer disabled:opacity-50 shrink-0 inline-flex items-center gap-1.5"
          >
            {checking && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Kiểm tra</span>
          </button>
        </form>
      </div>

      {checkedVoucher && (
        <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-emerald-400/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-white">
                Mã hợp lệ: {checkedVoucher.code} — {checkedVoucher.title}
              </p>
              <p className="text-[11px] text-emerald-100 mt-0.5">
                Đơn tối thiểu {formatPrice(checkedVoucher.minOrderValue)} • Giảm tối đa{" "}
                {formatPrice(checkedVoucher.maxDiscountValue)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(checkedVoucher.code);
              toast.success("Đã sao chép", `Đã sao chép mã ${checkedVoucher.code}`);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-emerald-950 text-xs font-extrabold hover:bg-emerald-50 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Lưu mã ngay</span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center gap-2.5 text-xs text-rose-100">
          <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}

