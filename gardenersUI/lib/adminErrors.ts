import { useAlertModalStore } from "@/stores/useAlertModalStore";

interface ApiErrorBody {
  statusCode?: number;
  status?: string;
  errorCode?: string;
  errorName?: string;
  message?: string;
  table?: string;
  constraint?: string;
}

/**
 * Hiển thị popup lỗi dùng chung từ phản hồi lỗi của backend (400/401/403/404/429...).
 * Trả về true nếu đã hiển thị popup.
 */
export function showApiErrorModal(httpStatus: number, body: ApiErrorBody | undefined, endpoint?: string) {
  const status = body?.statusCode ?? httpStatus;
  const statusText =
    body?.status ||
    ({ 400: "BAD_REQUEST", 401: "UNAUTHORIZED", 403: "FORBIDDEN", 404: "NOT_FOUND", 429: "TOO_MANY_REQUESTS" } as Record<number, string>)[status] ||
    "ERROR";

  const details = [
    endpoint ? `Endpoint: ${endpoint}` : null,
    body?.table ? `Bảng: ${body.table}` : null,
    body?.constraint ? `Ràng buộc: ${body.constraint}` : null,
    `Mã lỗi: ${status} ${statusText}`,
  ]
    .filter(Boolean)
    .join(" • ");

  const formattedStatusText =
    typeof statusText === "string" && statusText.trim()
      ? ` ${statusText.trim().toUpperCase()}`
      : "";

  useAlertModalStore.getState().openAlertModal({
    type: status === 401 ? "unauthorized" : status === 403 ? "forbidden" : "error",
    errorCode: `HTTP ${status}${formattedStatusText}${body?.errorCode ? ` (${body.errorCode})` : ""}`,
    errorName: body?.errorName || "Lỗi hệ thống",
    title: status === 400 ? "Không thể thực hiện thao tác" : "Yêu cầu không thành công",
    message: body?.message || "Đã có lỗi xảy ra. Vui lòng thử lại sau.",
    details,
    primaryActionLabel: "Đã hiểu",
    primaryActionHref: undefined,
    secondaryActionLabel: undefined,
    secondaryActionHref: undefined,
    onPrimaryAction: () => useAlertModalStore.getState().closeAlertModal(),
    onSecondaryAction: undefined,
  });
}

