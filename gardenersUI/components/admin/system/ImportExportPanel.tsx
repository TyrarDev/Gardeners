"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  Upload,
  FileSpreadsheet,
  Package,
  FolderTree,
  TicketPercent,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  X,
  Loader2,
  ShieldAlert,
  RefreshCw,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import * as XLSX from "xlsx";
import api from "@/lib/api";
import { toast } from "@/components/ui/Toast";
import { showApiErrorModal } from "@/lib/adminErrors";
import { useAdminPermissions } from "@/lib/permissions";

type ExportKey = "products" | "categories" | "vouchers" | "guides";
type ImportKey = "products" | "categories";

type Row = Record<string, string | number | boolean | null | undefined>;

interface ImportFieldError {
  row: number;
  field: string;
  fieldKey: string;
  value?: string | null;
  message: string;
}

interface ValidationResult {
  valid: boolean;
  totalRows: number;
  validRows: number;
  errorRows: number;
  fieldErrors: ImportFieldError[];
  errors: string[];
}

const EXPORTS: { key: ExportKey; label: string; desc: string; icon: React.ElementType; color: string }[] = [
  { key: "products", label: "Sản phẩm & biến thể", desc: "Mỗi biến thể một dòng (tên, SKU, giá, tồn kho)", icon: Package, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400" },
  { key: "categories", label: "Danh mục", desc: "Danh mục và danh mục cha", icon: FolderTree, color: "text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400" },
  { key: "vouchers", label: "Voucher", desc: "Mã giảm giá và điều kiện áp dụng", icon: TicketPercent, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400" },
  { key: "guides", label: "Cẩm nang", desc: "Bài viết cẩm nang làm vườn", icon: BookOpen, color: "text-violet-600 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-400" },
];

// Cột mẫu dùng cho cả file mẫu lẫn đọc file nhập
const IMPORT_TEMPLATES: Record<
  ImportKey,
  {
    label: string;
    headers: string[];
    requiredHeaders: string[];
    guides: { col: string; required: string; type: string; note: string }[];
    sample: Row[];
  }
> = {
  products: {
    label: "Sản phẩm & biến thể",
    headers: ["Tên sản phẩm", "Danh mục", "Mô tả", "Hướng dẫn sử dụng", "Tên biến thể", "SKU", "Giá bán", "Giá gốc", "Tồn kho"],
    requiredHeaders: ["Tên sản phẩm", "Danh mục", "Giá bán", "Tồn kho"],
    guides: [
      { col: "Tên sản phẩm", required: "Bắt buộc", type: "Văn bản (<= 255 ký tự)", note: "Trùng tên sẽ thêm biến thể vào sản phẩm đó" },
      { col: "Danh mục", required: "Bắt buộc", type: "Văn bản", note: "Phải khớp chính xác với tên danh mục đã có trong CSDL" },
      { col: "Mô tả", required: "Tùy chọn", type: "Văn bản", note: "Mô tả chi tiết sản phẩm" },
      { col: "Hướng dẫn sử dụng", required: "Tùy chọn", type: "Văn bản", note: "Hướng dẫn gieo trồng / sử dụng" },
      { col: "Tên biến thể", required: "Tùy chọn", type: "Văn bản (<= 150 ký tự)", note: "Bắt buộc nếu có nhập SKU; không được trùng trong cùng sản phẩm" },
      { col: "SKU", required: "Tùy chọn", type: "Văn bản (<= 100 ký tự)", note: "Mã SKU phải duy nhất trên toàn hệ thống" },
      { col: "Giá bán", required: "Bắt buộc", type: "Số > 0", note: "Chỉ nhập số dương, ví dụ: 35000" },
      { col: "Giá gốc", required: "Tùy chọn", type: "Số >= Giá bán", note: "Để trống nếu không có giá niêm yết gốc" },
      { col: "Tồn kho", required: "Bắt buộc", type: "Số nguyên >= 0", note: "Số lượng tồn kho ban đầu" },
    ],
    sample: [
      { "Tên sản phẩm": "Hạt giống cà chua bi", "Danh mục": "Hạt giống", "Mô tả": "Giống F1 năng suất cao", "Hướng dẫn sử dụng": "Gieo sâu 0.5cm", "Tên biến thể": "Gói 2g", SKU: "HG-CCB-2G", "Giá bán": 35000, "Giá gốc": 42000, "Tồn kho": 100 },
      { "Tên sản phẩm": "Hạt giống cà chua bi", "Danh mục": "Hạt giống", "Mô tả": "", "Hướng dẫn sử dụng": "", "Tên biến thể": "Gói 10g", SKU: "HG-CCB-10G", "Giá bán": 120000, "Giá gốc": 145000, "Tồn kho": 50 },
    ],
  },
  categories: {
    label: "Danh mục",
    headers: ["Tên danh mục", "Danh mục cha"],
    requiredHeaders: ["Tên danh mục"],
    guides: [
      { col: "Tên danh mục", required: "Bắt buộc", type: "Văn bản (<= 200 ký tự)", note: "Không được trùng với danh mục đã có trong CSDL hoặc trong file" },
      { col: "Danh mục cha", required: "Tùy chọn", type: "Văn bản", note: "Phải tồn tại trong CSDL hoặc ở dòng phía trên trong file" },
    ],
    sample: [
      { "Tên danh mục": "Hạt giống mới", "Danh mục cha": "" },
      { "Tên danh mục": "Hạt giống rau ăn lá", "Danh mục cha": "Hạt giống mới" },
    ],
  },
};

function downloadWorkbook(rows: Row[], sheetName: string, fileName: string, headers?: string[]) {
  const ws = XLSX.utils.json_to_sheet(rows, headers ? { header: headers } : undefined);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, fileName);
}

const num = (v: unknown) => {
  const n = Number(String(v ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const str = (v: unknown) => (v == null ? "" : String(v).trim());
const formatBytes = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

export default function ImportExportPanel() {
  const { can } = useAdminPermissions();
  const canImport = can("import_export.manage");
  const [activeTab, setActiveTab] = useState<"import" | "export">(canImport ? "import" : "export");
  const [exporting, setExporting] = useState<ExportKey | null>(null);
  const [importKey, setImportKey] = useState<ImportKey>("products");
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [validating, setValidating] = useState(false);
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [validateError, setValidateError] = useState<string | null>(null);
  const [headerError, setHeaderError] = useState<string | null>(null);
  const [onlyErrors, setOnlyErrors] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ created: number; variantsAdded?: number; skipped: number; errors: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const buildPayload = (key: ImportKey, sourceRows: Row[]) =>
    key === "products"
      ? sourceRows.map((r) => ({
          name: str(r["Tên sản phẩm"]),
          categoryName: str(r["Danh mục"]),
          description: str(r["Mô tả"]),
          usageInstruction: str(r["Hướng dẫn sử dụng"]),
          variantName: str(r["Tên biến thể"]),
          sku: str(r["SKU"]),
          price: num(r["Giá bán"]),
          originalPrice: str(r["Giá gốc"]) === "" ? null : num(r["Giá gốc"]),
          stockQuantity: Math.trunc(num(r["Tồn kho"])),
          priceRaw: str(r["Giá bán"]),
          originalPriceRaw: str(r["Giá gốc"]),
          stockQuantityRaw: str(r["Tồn kho"]),
        }))
      : sourceRows.map((r) => ({
          name: str(r["Tên danh mục"]),
          parentName: str(r["Danh mục cha"]),
        }));

  const runValidation = async (key: ImportKey, data: Row[]) => {
    setValidating(true);
    setValidateError(null);
    try {
      const payload = buildPayload(key, data);
      const res = await api.post(`/api/admin/import/${key}/validate`, payload);
      if (res.status === 200 && res.data) {
        const val = res.data as ValidationResult;
        setValidation(val);
        if (val.valid) {
          toast.success("Kiểm tra hợp lệ", `Tất cả ${val.totalRows} dòng đều khớp kiểu dữ liệu và CSDL.`);
        } else {
          toast.error("Phát hiện dữ liệu lỗi", `${val.fieldErrors.length} lỗi tại ${val.errorRows}/${val.totalRows} dòng.`);
        }
      } else {
        const msg = (res.data as { message?: string })?.message || `Máy chủ trả về mã ${res.status} khi kiểm tra file.`;
        setValidateError(msg);
      }
    } catch {
      setValidateError("Không thể kết nối máy chủ để đối chiếu dữ liệu với CSDL.");
    } finally {
      setValidating(false);
    }
  };

  const handleExport = async (key: ExportKey) => {
    setExporting(key);
    try {
      const date = new Date().toISOString().slice(0, 10);
      if (key === "products") {
        const res = await api.get("/api/products");
        if (res.status !== 200) return showApiErrorModal(res.status, res.data, "GET /api/products");
        const out: Row[] = [];
        for (const p of res.data as Array<Record<string, any>>) {
          const variants = p.variants?.length ? p.variants : [null];
          for (const v of variants) {
            out.push({
              "Tên sản phẩm": p.name,
              "Danh mục": p.categoryName,
              "Mô tả": p.description,
              "Hướng dẫn sử dụng": p.usageInstruction,
              "Tên biến thể": v?.variantName ?? "",
              SKU: v?.sku ?? "",
              "Giá bán": v?.price ?? p.price,
              "Giá gốc": v?.originalPrice ?? "",
              "Tồn kho": v?.stockQuantity ?? p.totalStock,
            });
          }
        }
        downloadWorkbook(out, "SanPham", `san-pham-${date}.xlsx`, IMPORT_TEMPLATES.products.headers);
        toast.success("Đã xuất Excel", `Đã xuất ${out.length} dòng sản phẩm.`);
      } else if (key === "categories") {
        const res = await api.get("/api/categories");
        if (res.status !== 200) return showApiErrorModal(res.status, res.data, "GET /api/categories");
        const list = res.data as Array<{ id: string; name: string; parentId?: string | null }>;
        const out = list.map((c) => ({ "Tên danh mục": c.name, "Danh mục cha": list.find((x) => x.id === c.parentId)?.name ?? "" }));
        downloadWorkbook(out, "DanhMuc", `danh-muc-${date}.xlsx`, IMPORT_TEMPLATES.categories.headers);
        toast.success("Đã xuất Excel", `Đã xuất ${out.length} danh mục.`);
      } else {
        const url = key === "vouchers" ? "/api/vouchers" : "/api/guides";
        const res = await api.get(url);
        if (res.status !== 200) return showApiErrorModal(res.status, res.data, `GET ${url}`);
        const data = (Array.isArray(res.data) ? res.data : res.data?.data) as Row[] | undefined;
        if (!data?.length) return toast.error("Không có dữ liệu", "Không có bản ghi nào để xuất.");
        downloadWorkbook(data, key === "vouchers" ? "Voucher" : "CamNang", `${key}-${date}.xlsx`);
        toast.success("Đã xuất Excel", `Đã xuất ${data.length} bản ghi.`);
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể kết nối máy chủ để xuất dữ liệu.");
    } finally {
      setExporting(null);
    }
  };

  const handleTemplate = async (key: ImportKey) => {
    const t = IMPORT_TEMPLATES[key];
    let sampleRows = t.sample;
    let existingCategories: string[] = [];

    try {
      const res = await api.get("/api/categories");
      if (res.status === 200 && Array.isArray(res.data)) {
        existingCategories = (res.data as Array<{ name: string }>).map((c) => c.name).filter(Boolean);
        if (key === "products" && existingCategories.length > 0) {
          sampleRows = t.sample.map((r) => ({ ...r, "Danh mục": existingCategories[0] }));
        }
      }
    } catch {
      // Fallback sang mẫu mặc định nếu không tải được danh mục
    }

    const wsSample = XLSX.utils.json_to_sheet(sampleRows, { header: t.headers });
    wsSample["!cols"] = t.headers.map((h) => ({ wch: Math.max(h.length + 6, 18) }));

    const guideRows: Row[] = t.guides.map((g) => ({
      "Tên cột": g.col,
      "Bắt buộc": g.required,
      "Kiểu dữ liệu": g.type,
      "Quy tắc & Ghi chú": g.note,
    }));
    if (existingCategories.length > 0) {
      guideRows.push({ "Tên cột": "", "Bắt buộc": "", "Kiểu dữ liệu": "", "Quy tắc & Ghi chú": "" });
      guideRows.push({
        "Tên cột": "DANH MỤC HIỆN CÓ TRONG CSDL",
        "Bắt buộc": `${existingCategories.length} danh mục`,
        "Kiểu dữ liệu": "Tham chiếu",
        "Quy tắc & Ghi chú": existingCategories.join(", "),
      });
    }
    const wsGuide = XLSX.utils.json_to_sheet(guideRows);
    wsGuide["!cols"] = [{ wch: 24 }, { wch: 16 }, { wch: 24 }, { wch: 64 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsSample, "DuLieuMau");
    XLSX.utils.book_append_sheet(wb, wsGuide, "HuongDan");
    XLSX.writeFile(wb, `mau-nhap-${key}.xlsx`);
    toast.success("Đã tải file mẫu", `File mẫu ${t.label} gồm sheet DuLieuMau và HuongDan.`);
  };

  const handleFile = async (file: File | undefined) => {
    setResult(null);
    setValidation(null);
    setValidateError(null);
    setHeaderError(null);
    setOnlyErrors(false);
    if (!file) return;
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      return toast.error("Sai định dạng", "Chỉ hỗ trợ file .xlsx, .xls hoặc .csv.");
    }
    if (file.size > 5 * 1024 * 1024) {
      return toast.error("File quá lớn", "Dung lượng tối đa 5MB.");
    }
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const data = XLSX.utils.sheet_to_json<Row>(sheet, { defval: "" });
      const tmpl = IMPORT_TEMPLATES[importKey];
      const present = Object.keys(data[0] ?? {});
      const missingRequired = tmpl.requiredHeaders.filter((h) => !present.includes(h));
      const unknownCols = present.filter((h) => !tmpl.headers.includes(h));

      if (data.length === 0) {
        setRows([]);
        setFileName("");
        setFileSize(0);
        setHeaderError("File Excel không có dòng dữ liệu nào.");
        return toast.error("File trống", "File không có dòng dữ liệu nào.");
      }

      if (missingRequired.length > 0) {
        setRows([]);
        setFileName(file.name);
        setFileSize(file.size);
        const msg = `Thiếu cột bắt buộc: ${missingRequired.join(", ")}.${unknownCols.length > 0 ? ` Cột không khớp mẫu: ${unknownCols.join(", ")}.` : ""} Vui lòng tải file mẫu chuẩn.`;
        setHeaderError(msg);
        return toast.error("Cấu trúc cột không khớp mẫu", msg);
      }

      setRows(data);
      setFileName(file.name);
      setFileSize(file.size);
      if (unknownCols.length > 0) {
        setHeaderError(`Lưu ý: Phát hiện cột lạ không thuộc mẫu (${unknownCols.join(", ")}) — hệ thống sẽ bỏ qua các cột này.`);
      }

      await runValidation(importKey, data);
    } catch {
      toast.error("Không đọc được file", "File bị hỏng hoặc không phải bảng tính hợp lệ.");
    }
  };

  const reset = () => {
    setRows([]);
    setFileName("");
    setFileSize(0);
    setValidation(null);
    setValidateError(null);
    setHeaderError(null);
    setOnlyErrors(false);
    setResult(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleImport = async () => {
    if (!validation?.valid) return;
    setImporting(true);
    try {
      const payload = buildPayload(importKey, rows);
      const url = `/api/admin/import/${importKey}`;
      const res = await api.post(url, payload);
      if (res.status === 200 && res.data?.success) {
        setResult(res.data);
        toast.success("Nhập dữ liệu xong", `Đã tạo ${res.data.created} bản ghi mới.`);
      } else {
        if (res.data?.fieldErrors) {
          const errs = res.data.fieldErrors as ImportFieldError[];
          const errRowSet = new Set(errs.map((e) => e.row));
          setValidation({
            valid: false,
            totalRows: rows.length,
            validRows: rows.length - errRowSet.size,
            errorRows: errRowSet.size,
            fieldErrors: errs,
            errors: res.data.errors ?? [],
          });
        }
        showApiErrorModal(res.status, res.data, `POST ${url}`);
      }
    } catch {
      toast.error("Lỗi mạng", "Không thể kết nối máy chủ để nhập dữ liệu.");
    } finally {
      setImporting(false);
    }
  };

  const headers = IMPORT_TEMPLATES[importKey].headers;
  const visibleRows = rows
    .map((r, i) => ({ r, excelRow: i + 2 }))
    .filter(({ excelRow }) => !onlyErrors || validation?.fieldErrors.some((e) => e.row === excelRow));

  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xs overflow-hidden">
      {/* 2 TAB NẰM NGANG */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/60">
        <div className="flex items-center gap-1">
          {canImport && (
            <button
              type="button"
              onClick={() => setActiveTab("import")}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors duration-150 cursor-pointer -mb-px ${
                activeTab === "import"
                  ? "border-emerald-600 text-emerald-700 dark:text-emerald-300"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <Upload className="w-4 h-4" />
              Nhập dữ liệu từ Excel
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab("export")}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors duration-150 cursor-pointer -mb-px ${
              activeTab === "export" || !canImport
                ? "border-emerald-600 text-emerald-700 dark:text-emerald-300"
                : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <Download className="w-4 h-4" />
            Xuất dữ liệu ra Excel
          </button>
        </div>
      </div>

      {/* TAB: XUẤT DỮ LIỆU */}
      {(activeTab === "export" || !canImport) && (
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Xuất dữ liệu ra Excel</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Chọn loại dữ liệu để tải file .xlsx từ hệ thống</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {EXPORTS.map((e) => {
              const Icon = e.icon;
              const isBusy = exporting === e.key;
              return (
                <button
                  key={e.key}
                  onClick={() => handleExport(e.key)}
                  disabled={exporting !== null}
                  className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-zinc-200/90 dark:border-zinc-800 hover:border-emerald-400/80 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 disabled:opacity-60 text-left transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className={`p-2.5 rounded-xl shrink-0 ${e.color}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">{e.label}</span>
                      <span className="block text-xs text-zinc-500 dark:text-zinc-400 truncate">{e.desc}</span>
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 group-hover:bg-emerald-600 group-hover:text-white text-xs font-semibold text-zinc-700 dark:text-zinc-300 shrink-0 transition-colors">
                    {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5" />}
                    {isBusy ? "Đang xuất..." : "Xuất .xlsx"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: NHẬP DỮ LIỆU */}
      {activeTab === "import" && canImport && (
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">Nhập dữ liệu từ Excel</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Kiểm tra từng trường dữ liệu & đối chiếu cơ sở dữ liệu ngay khi tải file lên
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleTemplate(importKey)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Tải file mẫu ({IMPORT_TEMPLATES[importKey].label})
          </button>
        </div>

        {/* Chọn loại dữ liệu nhập */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-zinc-100 dark:border-zinc-800">
          <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 gap-1">
            {(Object.keys(IMPORT_TEMPLATES) as ImportKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setImportKey(k);
                  reset();
                }}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  importKey === k
                    ? "bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-300 shadow-xs"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                }`}
              >
                {IMPORT_TEMPLATES[k].label}
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            File mẫu gồm sheet <strong className="text-zinc-700 dark:text-zinc-300">DuLieuMau</strong> & <strong className="text-zinc-700 dark:text-zinc-300">HuongDan</strong>
          </span>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {/* Dropzone khi chưa có dòng dữ liệu */}
        {rows.length === 0 ? (
          <div
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center gap-2.5 p-10 rounded-2xl border-2 border-dashed text-center cursor-pointer transition-all ${
              isDragging
                ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 scale-[0.995]"
                : "border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 hover:bg-zinc-50/60 dark:hover:bg-zinc-800/30"
            }`}
          >
            <div className="p-3.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                {fileName || "Kéo thả hoặc bấm để chọn file Excel / CSV"}
              </p>
              <p className="text-xs text-zinc-400">Hỗ trợ .xlsx, .xls, .csv • Dung lượng tối đa 5MB • Tối đa 2.000 dòng</p>
            </div>
          </div>
        ) : (
          /* Thanh thông tin file gọn gàng khi đã đọc xong */
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-800/40">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 shrink-0">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">{fileName}</p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {formatBytes(fileSize)} • {rows.length} dòng dữ liệu
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer transition-colors"
              >
                Đổi file khác
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Bỏ file
              </button>
            </div>
          </div>
        )}

        {headerError && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            <span>{headerError}</span>
          </div>
        )}

        {validating && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 text-xs font-semibold text-blue-700 dark:text-blue-300">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>Đang kiểm tra từng trường dữ liệu và đối chiếu với cơ sở dữ liệu...</span>
          </div>
        )}

        {validateError && !validating && rows.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{validateError}</span>
            </div>
            <button
              type="button"
              onClick={() => runValidation(importKey, rows)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Kiểm tra lại
            </button>
          </div>
        )}

        {rows.length > 0 && (
          <div className="space-y-3.5">
            {validation && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-3 ${
                  validation.valid
                    ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-100"
                    : "border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/25 text-rose-900 dark:text-rose-100"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {validation.valid ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Dữ liệu hợp lệ 100% — Sẵn sàng nhập vào hệ thống</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>Phát hiện {validation.fieldErrors.length} lỗi ở {validation.errorRows}/{validation.totalRows} dòng</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white/80 dark:bg-zinc-900/70 font-semibold text-zinc-700 dark:text-zinc-300">
                      Tổng: {validation.totalRows}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/60 font-semibold text-emerald-700 dark:text-emerald-300">
                      Hợp lệ: {validation.validRows}
                    </span>
                    {validation.errorRows > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-900/60 font-semibold text-rose-700 dark:text-rose-300">
                        Lỗi: {validation.errorRows}
                      </span>
                    )}
                  </div>
                </div>

                {!validation.valid && validation.fieldErrors.length > 0 && (
                  <div className="rounded-lg bg-white/70 dark:bg-zinc-900/60 border border-rose-200/70 dark:border-rose-900/50 p-2.5 max-h-36 overflow-y-auto thin-scrollbar space-y-1.5">
                    {validation.fieldErrors.map((err, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs">
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 font-mono font-semibold shrink-0">
                          Dòng {err.row}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold shrink-0">
                          {err.field}
                        </span>
                        <span className="text-rose-800 dark:text-rose-200">
                          {err.message}
                          {err.value ? <span className="opacity-70"> (Giá trị: &quot;{err.value}&quot;)</span> : null}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Xem trước dữ liệu ({Math.min(visibleRows.length, 100)}/{visibleRows.length} dòng)
              </p>
              {validation && validation.errorRows > 0 && (
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyErrors}
                    onChange={(e) => setOnlyErrors(e.target.checked)}
                    className="rounded border-rose-300 text-rose-600 focus:ring-rose-500"
                  />
                  Chỉ xem dòng lỗi ({validation.errorRows})
                </label>
              )}
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto thin-scrollbar rounded-xl border border-zinc-200 dark:border-zinc-800">
              <table className="w-full text-xs">
                <thead className="bg-zinc-50 dark:bg-zinc-800/90 sticky top-0 z-10 border-b border-zinc-200 dark:border-zinc-800">
                  <tr>
                    <th className="px-3 py-2.5 text-left font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">Dòng</th>
                    <th className="px-3 py-2.5 text-left font-semibold text-zinc-500 dark:text-zinc-400 whitespace-nowrap">Kiểm tra</th>
                    {headers.map((h) => (
                      <th key={h} className="px-3 py-2.5 text-left font-semibold text-zinc-600 dark:text-zinc-300 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {visibleRows.slice(0, 100).map(({ r, excelRow }) => {
                    const rowErrs = validation?.fieldErrors.filter((e) => e.row === excelRow) ?? [];
                    const hasRowErr = rowErrs.length > 0;
                    return (
                      <tr
                        key={excelRow}
                        className={`transition-colors ${
                          hasRowErr
                            ? "bg-rose-50/40 dark:bg-rose-950/15 hover:bg-rose-50/70"
                            : "hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40"
                        }`}
                      >
                        <td className="px-3 py-2 font-mono text-[11px] text-zinc-500 whitespace-nowrap align-top">{excelRow}</td>
                        <td className="px-3 py-2 whitespace-nowrap align-top">
                          {validation ? (
                            hasRowErr ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-[11px] font-semibold">
                                {rowErrs.length} lỗi
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold">
                                Hợp lệ
                              </span>
                            )
                          ) : (
                            <span className="text-[11px] text-zinc-400">—</span>
                          )}
                        </td>
                        {headers.map((h) => {
                          const cellErr = rowErrs.find((e) => e.field === h);
                          return (
                            <td
                              key={h}
                              title={cellErr?.message}
                              className={`px-3 py-2 max-w-[200px] align-top ${
                                cellErr
                                  ? "bg-rose-100/70 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-medium"
                                  : "text-zinc-700 dark:text-zinc-300"
                              }`}
                            >
                              <div className="truncate">{String(r[h] ?? "")}</div>
                              {cellErr && (
                                <div className="text-[10px] leading-tight text-rose-600 dark:text-rose-400 mt-0.5 whitespace-normal">
                                  {cellErr.message}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <button
              onClick={handleImport}
              disabled={importing || validating || !validation?.valid}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 disabled:text-zinc-500 dark:disabled:text-zinc-500 disabled:cursor-not-allowed shadow-sm shadow-emerald-600/20 disabled:shadow-none transition-all cursor-pointer"
            >
              {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {importing
                ? "Đang nhập dữ liệu..."
                : validating
                ? "Đang kiểm tra dữ liệu với CSDL..."
                : validateError
                ? "Chưa thể nhập do lỗi kết nối kiểm tra"
                : validation && !validation.valid
                ? `Không thể nhập (${validation.fieldErrors.length} lỗi cần sửa)`
                : `Nhập ${rows.length} dòng vào hệ thống`}
            </button>
          </div>
        )}

        {result && (
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 space-y-2 text-sm">
            <p className="flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" /> Tạo mới {result.created}
              {result.variantsAdded !== undefined && ` • thêm ${result.variantsAdded} biến thể`} • bỏ qua {result.skipped}
            </p>
            {result.errors.length > 0 && (
              <div className="text-amber-700 dark:text-amber-300">
                <p className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="w-4 h-4" /> {result.errors.length} dòng lỗi
                </p>
                <ul className="mt-1 list-disc pl-6 text-xs space-y-0.5 max-h-32 overflow-y-auto">
                  {result.errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      )}
    </div>
  );
}
