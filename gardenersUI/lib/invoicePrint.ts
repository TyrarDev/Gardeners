export interface PrintableOrderItem {
  productName: string;
  variantName?: string;
  quantity: number;
  unitPrice: number;
  totalPrice?: number;
}

export interface PrintableOrderData {
  orderCode: string;
  createdAt?: string;
  customerName?: string;
  customerPhone?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  orderStatus?: string;
  shipFee?: number;
  discount?: number;
  totalAmount: number;
  items: PrintableOrderItem[];
}

function fmtMoney(v: number) {
  return `${Math.round(v || 0).toLocaleString("vi-VN")} ₫`;
}

function esc(s?: string | null) {
  return (s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function openPrintWindow(title: string, bodyHtml: string) {
  const win = window.open("", "_blank", "width=900,height=780");
  if (!win) return;
  win.document.open();
  win.document.write(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>
    * { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
    body { margin: 0; padding: 24px; color: #18181b; background: #fff; }
    .container { max-width: 780px; margin: 0 auto; border: 1px solid #e4e4e7; border-radius: 14px; padding: 28px; }
    .slip { max-width: 560px; margin: 0 auto; border: 2px dashed #18181b; border-radius: 12px; padding: 20px; }
    .row { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .brand { font-size: 22px; font-weight: 900; color: #059669; letter-spacing: -0.5px; }
    .muted { color: #71717a; font-size: 12px; }
    .badge { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #f4f4f5; text-align: left; padding: 9px 10px; font-weight: 700; border-bottom: 1px solid #e4e4e7; }
    td { padding: 9px 10px; border-bottom: 1px solid #f4f4f5; }
    .right { text-align: right; }
    .summary { margin-top: 16px; width: 280px; margin-left: auto; font-size: 13px; }
    .summary-row { display: flex; justify-content: space-between; padding: 4px 0; }
    .summary-total { font-size: 16px; font-weight: 800; color: #059669; border-top: 2px solid #e4e4e7; padding-top: 8px; margin-top: 6px; }
    .cod-box { margin-top: 14px; padding: 12px 16px; border: 2px solid #18181b; border-radius: 10px; text-align: center; }
    .cod-amount { font-size: 24px; font-weight: 900; margin-top: 4px; }
    .barcode { font-family: monospace; letter-spacing: 4px; font-size: 15px; font-weight: 700; text-align: center; padding: 8px; background: #f4f4f5; border-radius: 6px; margin: 12px 0; }
    .no-print { text-align: center; margin-bottom: 16px; }
    .btn { padding: 8px 18px; border-radius: 8px; border: none; background: #059669; color: #fff; font-weight: 700; cursor: pointer; font-size: 13px; }
    @media print { .no-print { display: none; } body { padding: 0; } .container { border: none; } }
  </style>
</head>
<body>
  <div class="no-print">
    <button class="btn" onclick="window.print()">In / Lưu thành PDF</button>
  </div>
  ${bodyHtml}
  <script>setTimeout(() => { window.focus(); window.print(); }, 250);</script>
</body>
</html>`);
  win.document.close();
}

export function printCustomerInvoice(order: PrintableOrderData) {
  const subtotal = order.items.reduce(
    (s, it) => s + (it.totalPrice ?? it.unitPrice * it.quantity),
    0
  );
  const rowsHtml = order.items
    .map(
      (it, i) => `<tr>
      <td>${i + 1}</td>
      <td><strong>${esc(it.productName)}</strong>${
        it.variantName ? `<div class="muted">${esc(it.variantName)}</div>` : ""
      }</td>
      <td class="right">${it.quantity}</td>
      <td class="right">${fmtMoney(it.unitPrice)}</td>
      <td class="right"><strong>${fmtMoney(it.totalPrice ?? it.unitPrice * it.quantity)}</strong></td>
    </tr>`
    )
    .join("");

  const html = `
  <div class="container">
    <div class="row">
      <div>
        <div class="brand">🌱 GARDENERS STORE</div>
        <div class="muted">Hệ thống Hạt giống F1, Đất sạch & Vật tư Nông nghiệp Xanh</div>
        <div class="muted">Hotline: 1900 8888 · Website: gardeners.vn</div>
      </div>
      <div class="right">
        <div style="font-size:18px;font-weight:800;">HÓA ĐƠN MUA HÀNG</div>
        <div class="muted">Mã đơn: <strong>${esc(order.orderCode)}</strong></div>
        <div class="muted">Ngày đặt: ${esc(order.createdAt || new Date().toLocaleDateString("vi-VN"))}</div>
        <div style="margin-top:6px;"><span class="badge">${esc(order.paymentStatus || "Chờ thanh toán")}</span></div>
      </div>
    </div>

    <hr style="border:none;border-top:1px solid #e4e4e7;margin:18px 0;" />

    <div class="row" style="font-size:13px;">
      <div>
        <div class="muted">THÔNG TIN NGƯỜI NHẬN</div>
        <div style="font-weight:700;margin-top:3px;">${esc(order.customerName || "Khách hàng Gardeners")}</div>
        ${order.customerPhone ? `<div>SĐT: ${esc(order.customerPhone)}</div>` : ""}
        <div>Địa chỉ: ${esc(order.shippingAddress || "Nhận tại cửa hàng")}</div>
      </div>
      <div class="right">
        <div class="muted">PHƯƠNG THỨC & TRẠNG THÁI</div>
        <div style="margin-top:3px;">Thanh toán: <strong>${esc(order.paymentMethod || "COD")}</strong></div>
        <div>Trạng thái đơn: <strong>${esc(order.orderStatus || "Đang xử lý")}</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Sản phẩm / Quy cách</th>
          <th class="right">SL</th>
          <th class="right">Đơn giá</th>
          <th class="right">Thành tiền</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div class="summary">
      <div class="summary-row"><span>Tạm tính:</span><span>${fmtMoney(subtotal)}</span></div>
      <div class="summary-row"><span>Phí vận chuyển:</span><span>${fmtMoney(order.shipFee || 0)}</span></div>
      ${
        order.discount
          ? `<div class="summary-row"><span>Giảm giá Voucher:</span><span>-${fmtMoney(order.discount)}</span></div>`
          : ""
      }
      <div class="summary-row summary-total"><span>Tổng thanh toán:</span><span>${fmtMoney(order.totalAmount)}</span></div>
    </div>

    <p class="muted" style="text-align:center;margin-top:28px;">
      Cảm ơn quý khách đã đồng hành cùng Gardeners Store!
    </p>
  </div>`;

  openPrintWindow(`Hoa-don-${order.orderCode}`, html);
}

export function printAdminShippingSlip(order: PrintableOrderData) {
  const isPaid =
    (order.paymentStatus || "").toLowerCase().includes("đã thanh toán") ||
    (order.paymentStatus || "").toLowerCase() === "paid";
  const codAmount = isPaid ? 0 : order.totalAmount;

  const itemsHtml = order.items
    .map(
      (it) => `<tr>
      <td>${esc(it.productName)}${it.variantName ? ` (${esc(it.variantName)})` : ""}</td>
      <td class="right"><strong>x${it.quantity}</strong></td>
    </tr>`
    )
    .join("");

  const html = `
  <div class="slip">
    <div class="row">
      <div>
        <div class="brand">🌱 GARDENERS EXPRESS</div>
        <div class="muted">PHIẾU GIAO HÀNG KIÊM KIỂM KHO</div>
      </div>
      <div class="right">
        <div style="font-weight:800;font-size:14px;">${esc(order.orderCode)}</div>
        <div class="muted">${esc(order.createdAt || "")}</div>
      </div>
    </div>

    <div class="barcode">||| |||| || ||| ${esc(order.orderCode)} ||| || ||||</div>

    <div style="font-size:13px;padding:10px 12px;background:#fafafa;border-radius:8px;border:1px solid #e4e4e7;">
      <div class="muted">NGƯỜI NHẬN:</div>
      <div style="font-size:15px;font-weight:800;margin-top:2px;">${esc(order.customerName || "Khách hàng")} ${
    order.customerPhone ? `— ${esc(order.customerPhone)}` : ""
  }</div>
      <div style="margin-top:4px;"><strong>Địa chỉ:</strong> ${esc(order.shippingAddress || "")}</div>
    </div>

    <table>
      <thead>
        <tr><th>Danh sách vật tư đóng gói</th><th class="right">SL</th></tr>
      </thead>
      <tbody>${itemsHtml}</tbody>
    </table>

    <div class="cod-box">
      <div class="muted">TIỀN THU HỘ NGƯỜI NHẬN (COD)</div>
      <div class="cod-amount">${codAmount === 0 ? "0 ₫ (ĐÃ THANH TOÁN)" : fmtMoney(codAmount)}</div>
    </div>

    <div class="muted" style="text-align:center;margin-top:12px;">
      ⚠️ Hàng hạt giống / cây trồng & chế phẩm sinh học — Xin vui lòng nhẹ tay, tránh ẩm ướt!
    </div>
  </div>`;

  openPrintWindow(`Phieu-giao-hang-${order.orderCode}`, html);
}
