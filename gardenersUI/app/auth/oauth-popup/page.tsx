"use client";

import React, { useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function OAuthPopupContent() {
  const searchParams = useSearchParams();
  const provider = (searchParams.get("provider") || "google") as
    | "facebook"
    | "google"
    | "zalo";

  useEffect(() => {
    const redirectUri = `${window.location.origin}/auth/oauth-callback`;

    if (provider === "google") {
      const googleClientId =
        process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ||
        "235391110481-vi6j8qte4hq45l5ef3osum3efp2n6bmr.apps.googleusercontent.com";

      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
        googleClientId
      )}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&response_type=token&scope=${encodeURIComponent(
        "openid email profile"
      )}&prompt=select_account&state=google&include_granted_scopes=true`;
    } else if (provider === "facebook") {
      const fbAppId =
        process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "1095908039722098";

      window.location.href = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(
        fbAppId
      )}&redirect_uri=${encodeURIComponent(
        redirectUri
      )}&scope=public_profile,email&response_type=token,granted_scopes&state=facebook&display=popup`;
    } else if (provider === "zalo") {
      const zaloAppId = process.env.NEXT_PUBLIC_ZALO_APP_ID || "";

      window.location.href = `https://oauth.zaloapp.com/v4/permission?app_id=${encodeURIComponent(
        zaloAppId
      )}&redirect_uri=${encodeURIComponent(redirectUri)}&state=zalo`;
    }
  }, [provider]);

  const providerNames: Record<string, string> = {
    google: "Google",
    facebook: "Facebook",
    zalo: "Zalo",
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-sm font-bold text-zinc-700">
          Đang chuyển hướng tới cổng đăng nhập chính thức của {providerNames[provider] || provider}...
        </p>
        <p className="text-xs text-zinc-400">
          Vui lòng đợi trong giây lát.
        </p>
      </div>
    </div>
  );
}

export default function OAuthPopupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      }
    >
      <OAuthPopupContent />
    </Suspense>
  );
}
