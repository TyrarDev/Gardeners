"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const processedCodes = new Set<string>();

export default function OAuthCallbackPage() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [providerName, setProviderName] = useState<string>("mạng xã hội");
  const isHandledRef = React.useRef(false);

  useEffect(() => {
    if (isHandledRef.current) return;
    isHandledRef.current = true;

    try {
      const hash = window.location.hash.substring(1);
      const hashParams = new URLSearchParams(hash);
      const searchParams = new URLSearchParams(window.location.search);

      const accessToken = hashParams.get("access_token") || searchParams.get("access_token");
      const code = searchParams.get("code") || hashParams.get("code");
      const state = hashParams.get("state") || searchParams.get("state") || "";
      const error = hashParams.get("error") || searchParams.get("error");
      const errorDescription = hashParams.get("error_description") || searchParams.get("error_description");

      // Xác định provider từ state hoặc đặc tính token
      let provider: "google" | "facebook" | "zalo" = "facebook";
      if (state.includes("google") || (accessToken && accessToken.startsWith("ya29."))) {
        provider = "google";
        setProviderName("Google");
      } else if (state.includes("zalo")) {
        provider = "zalo";
        setProviderName("Zalo");
      } else {
        provider = "facebook";
        setProviderName("Facebook");
      }

      if (error) {
        if (window.opener) {
          window.opener.postMessage(
            { type: "OAUTH_CANCEL", provider },
            window.location.origin
          );
        }
        window.close();
        return;
      }

      // 1. Xử lý Google OAuth chính thức
      if (provider === "google") {
        if (!accessToken) {
          setErrorMsg("Không tìm thấy Access Token từ Google.");
          return;
        }

        // Gọi API chính thức của Google để lấy thông tin hồ sơ
        fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        })
          .then((res) => {
            if (!res.ok) throw new Error("Không thể xác thực thông tin tài khoản Google.");
            return res.json();
          })
          .then((profile) => {
            if (typeof window !== "undefined" && accessToken) {
              localStorage.setItem("google_access_token", accessToken);
            }
            if (window.opener) {
              window.opener.postMessage(
                {
                  type: "OAUTH_SUCCESS",
                  provider: "google",
                  data: {
                    provider: "google",
                    token: accessToken,
                    email: profile.email || `google_${profile.sub}@gmail.com`,
                    fullName: profile.name || "Người dùng Google",
                    avatarUrl: profile.picture || "",
                  },
                },
                window.location.origin
              );
            }
            window.close();
          })
          .catch((err) => {
            setErrorMsg(err.message || "Lỗi xử lý tài khoản Google");
          });
        return;
      }

      // 2. Xử lý Facebook OAuth chính thức
      if (provider === "facebook") {
        if (!accessToken) {
          setErrorMsg("Không tìm thấy Access Token từ Facebook.");
          return;
        }

        fetch(
          `https://graph.facebook.com/me?fields=id,name,email,picture.width(200).height(200)&access_token=${accessToken}`
        )
          .then((res) => {
            if (!res.ok) throw new Error("Không thể xác thực tài khoản Facebook.");
            return res.json();
          })
          .then((profile) => {
            if (window.opener) {
              window.opener.postMessage(
                {
                  type: "OAUTH_SUCCESS",
                  provider: "facebook",
                  data: {
                    provider: "facebook",
                    token: accessToken,
                    email: profile.email || `facebook_${profile.id}@gardeners.vn`,
                    fullName: profile.name || "Người dùng Facebook",
                    avatarUrl: profile.picture?.data?.url || "",
                  },
                },
                window.location.origin
              );
            }
            window.close();
          })
          .catch((err) => {
            setErrorMsg(err.message || "Lỗi xử lý tài khoản Facebook");
          });
        return;
      }

      // 3. Xử lý Zalo OAuth chính thức
      if (provider === "zalo") {
        if (!code) {
          setErrorMsg("Không tìm thấy mã xác thực (code) từ Zalo.");
          return;
        }

        if (processedCodes.has(code)) {
          return;
        }
        processedCodes.add(code);

        // Lấy code_verifier từ:
        // 1. state query param (zalo_{verifier})
        // 2. localStorage
        // 3. sessionStorage
        const stateVerifier = state.startsWith("zalo_") ? state.slice(5) : "";
        const codeVerifier =
          stateVerifier ||
          (typeof window !== "undefined"
            ? localStorage.getItem("zalo_code_verifier") ||
              sessionStorage.getItem("zalo_code_verifier") ||
              ""
            : "");

        // Gọi Next.js API Route đổi code lấy token & profile người dùng Zalo
        fetch("/api/auth/zalo-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            code,
            code_verifier: codeVerifier,
          }),
        })
          .then(async (res) => {
            const result = await res.json();
            if (!res.ok || !result.success) {
              throw new Error(
                result.message || "Không thể xác thực tài khoản Zalo."
              );
            }
            return result.data;
          })
          .then((zaloPayload) => {
            if (window.opener) {
              window.opener.postMessage(
                {
                  type: "OAUTH_SUCCESS",
                  provider: "zalo",
                  data: zaloPayload,
                },
                window.location.origin
              );
            }
            window.close();
          })
          .catch((err) => {
            setErrorMsg(err.message || "Lỗi xử lý tài khoản Zalo");
          });
        return;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Lỗi kết nối";
      setErrorMsg(msg);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-sans">
      {!errorMsg ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          <p className="text-sm font-bold text-zinc-700">
            Đang xác thực tài khoản {providerName} của bạn...
          </p>
          <p className="text-xs text-zinc-400">
            Cửa sổ này sẽ tự động đóng sau khi hoàn tất.
          </p>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl shadow-md border border-rose-100 max-w-sm">
          <p className="text-sm font-bold text-rose-600 mb-2">Đăng nhập không thành công</p>
          <p className="text-xs text-zinc-500 mb-4">{errorMsg}</p>
          <button
            type="button"
            onClick={() => window.close()}
            className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 rounded-xl text-xs font-bold text-zinc-700 cursor-pointer"
          >
            Đóng cửa sổ
          </button>
        </div>
      )}
    </div>
  );
}
