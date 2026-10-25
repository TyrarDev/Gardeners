"use client";

export interface SocialAuthPayload {
  provider: "facebook" | "google" | "zalo";
  email: string;
  fullName: string;
  avatarUrl?: string;
  token: string;
}

export interface OpenOAuthPopupOptions {
  provider: "facebook" | "google" | "zalo";
  scope?: string;
  onSuccess: (data: SocialAuthPayload) => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
}

// Sinh ngẫu nhiên code_verifier 43 ký tự cho Zalo PKCE
function generateZaloCodeVerifier(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  const randomBytes = new Uint8Array(43);
  window.crypto.getRandomValues(randomBytes);
  for (let i = 0; i < 43; i++) {
    result += chars[randomBytes[i] % chars.length];
  }
  return result;
}

// Tính code_challenge = Base64Url(SHA256(code_verifier))
async function generateZaloCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const hash = await window.crypto.subtle.digest("SHA-256", data);
  const base64 = btoa(String.fromCharCode(...new Uint8Array(hash)));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Mở cửa sổ Popup OAuth CHÍNH THỨC của Google, Facebook, hoặc Zalo
 */
export function openOAuthPopup({
  provider,
  scope,
  onSuccess,
  onError,
  onCancel,
}: OpenOAuthPopupOptions): Window | null {
  if (typeof window === "undefined") return null;

  // Kích thước chuẩn cửa sổ đăng nhập OAuth
  const width = 600;
  const height = 700;
  const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
  const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);

  const redirectUri = `${window.location.origin}/auth/oauth-callback`;

  let popupUrl = "";

  if (provider === "google") {
    const googleClientId =
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
      "235391110481-vi6j8qte4hq45l5ef3osum3efp2n6bmr.apps.googleusercontent.com";

    const scopes =
      scope ||
      "openid email profile https://www.googleapis.com/auth/calendar.events";

    // Cửa sổ đăng nhập CHÍNH THỨC của Google Accounts (accounts.google.com)
    popupUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      googleClientId
    )}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=token&scope=${encodeURIComponent(
      scopes
    )}&prompt=consent select_account&state=google&include_granted_scopes=true`;
  } else if (provider === "facebook") {
    const fbAppId =
      process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "1095908039722098";

    // Cửa sổ đăng nhập CHÍNH THỨC của Facebook (facebook.com)
    popupUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(
      fbAppId
    )}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=public_profile,email&response_type=token,granted_scopes&state=facebook&display=popup`;
  }

  // Mở popup ngay lập tức trong luồng click event để không bị trình duyệt chặn
  const popupWindow = window.open(
    popupUrl || "about:blank",
    `${provider}_official_oauth_popup`,
    `width=${width},height=${height},top=${top},left=${left},status=no,resizable=yes,scrollbars=yes`
  );

  if (!popupWindow) {
    onError?.("Trình duyệt đã chặn cửa sổ Popup. Vui lòng cho phép Popup trên trình duyệt để tiếp tục.");
    return null;
  }

  // Nếu là Zalo, sinh mã PKCE (code_verifier & code_challenge) và chuyển hướng popup
  if (provider === "zalo") {
    const zaloAppId = process.env.NEXT_PUBLIC_ZALO_APP_ID || "";
    if (!zaloAppId) {
      onError?.("Chưa cấu hình NEXT_PUBLIC_ZALO_APP_ID trong file .env");
      popupWindow.close();
      return null;
    }

    const verifier = generateZaloCodeVerifier();
    localStorage.setItem("zalo_code_verifier", verifier);
    sessionStorage.setItem("zalo_code_verifier", verifier);

    generateZaloCodeChallenge(verifier)
      .then((challenge) => {
        const stateParam = `zalo_${verifier}`;
        const zaloAuthUrl = `https://oauth.zaloapp.com/v4/permission?app_id=${encodeURIComponent(
          zaloAppId
        )}&redirect_uri=${encodeURIComponent(
          redirectUri
        )}&code_challenge=${challenge}&state=${encodeURIComponent(stateParam)}`;

        if (popupWindow && !popupWindow.closed) {
          popupWindow.location.href = zaloAuthUrl;
        }
      })
      .catch((err) => {
        onError?.("Lỗi tạo mã bảo mật PKCE cho Zalo: " + String(err));
        popupWindow.close();
      });
  }

  let isResolved = false;

  const messageHandler = (event: MessageEvent) => {
    // Chỉ chấp nhận message từ cùng origin
    if (event.origin !== window.location.origin) return;

    if (
      (event.data?.type === "OAUTH_SUCCESS" && event.data?.provider === provider) ||
      (event.data?.type === "FB_OAUTH_SUCCESS" && provider === "facebook")
    ) {
      isResolved = true;
      window.removeEventListener("message", messageHandler);
      clearInterval(timer);
      const data = (event.data?.data || {}) as SocialAuthPayload;
      if (!data.provider) {
        data.provider = (event.data?.provider || provider) as "facebook" | "google" | "zalo";
      }
      onSuccess(data);
    } else if (
      (event.data?.type === "OAUTH_CANCEL" && event.data?.provider === provider) ||
      (event.data?.type === "FB_OAUTH_CANCEL" && provider === "facebook")
    ) {
      isResolved = true;
      window.removeEventListener("message", messageHandler);
      clearInterval(timer);
      onCancel?.();
    }
  };

  window.addEventListener("message", messageHandler);

  // Giám sát khi người dùng tự tay tắt cửa sổ popup mà không xác nhận
  // Bọc trong try/catch để tránh vi phạm Cross-Origin-Opener-Policy (COOP) từ Google/Facebook
  let checkAttempts = 0;
  const timer = setInterval(() => {
    checkAttempts++;
    try {
      if (popupWindow && popupWindow.closed) {
        clearInterval(timer);
        window.removeEventListener("message", messageHandler);
        if (!isResolved) {
          onCancel?.();
        }
      }
    } catch {
      // Bỏ qua lỗi COOP khi trình duyệt đang hiển thị trang đích ngoài domain
    }

    if (checkAttempts > 300) {
      clearInterval(timer);
    }
  }, 1000);

  return popupWindow;
}
