import { NextRequest, NextResponse } from "next/server";

// Cache in-memory tạm thời (30 giây) để chống duplicate request làm cháy mã authorization code của Zalo
const tokenResponseCache = new Map<string, { data: unknown; timestamp: number }>();

export async function POST(req: NextRequest) {
  try {
    const { code, code_verifier } = await req.json();

    const appId =
      process.env.NEXT_PUBLIC_ZALO_APP_ID?.trim() ||
      process.env.ZALO_APP_ID?.trim() ||
      "";
    const secretKey =
      process.env.ZALO_APP_SECRET?.trim() ||
      process.env.ZALO_SECRET_KEY?.trim() ||
      "";

    if (!appId || !secretKey || secretKey === "YOUR_ZALO_APP_SECRET_HERE") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Chưa cấu hình chính xác NEXT_PUBLIC_ZALO_APP_ID hoặc ZALO_APP_SECRET trong file .env",
        },
        { status: 400 }
      );
    }

    if (!code) {
      return NextResponse.json(
        { success: false, message: "Thiếu mã xác thực (code) từ Zalo." },
        { status: 400 }
      );
    }

    // Nếu mã code này vừa được xử lý thành công trong 30s qua, trả về ngay từ cache
    const cached = tokenResponseCache.get(code);
    if (cached && Date.now() - cached.timestamp < 30000) {
      return NextResponse.json(cached.data);
    }

    // 1. Đổi authorization code lấy Access Token từ Zalo OAuth v4
    const tokenParams = new URLSearchParams({
      app_id: appId,
      code,
      grant_type: "authorization_code",
    });

    if (code_verifier) {
      tokenParams.append("code_verifier", code_verifier);
    }

    const tokenRes = await fetch("https://oauth.zaloapp.com/v4/access_token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        secret_key: secretKey,
      },
      body: tokenParams.toString(),
    });

    const tokenData = await tokenRes.json();

    if (tokenData.error || !tokenData.access_token) {
      console.error("[Zalo OAuth] Error getting access token:", tokenData);
      return NextResponse.json(
        {
          success: false,
          message:
            tokenData.error_description ||
            tokenData.message ||
            "Không thể lấy Access Token từ Zalo.",
          error: tokenData,
        },
        { status: 400 }
      );
    }

    const accessToken = tokenData.access_token;

    // 2. Lấy thông tin người dùng từ Zalo Social API
    const userRes = await fetch(
      "https://graph.zalo.me/v2.0/me?fields=id,name,picture",
      {
        headers: {
          access_token: accessToken,
        },
      }
    );

    const userData = await userRes.json();

    if (userData.error && userData.error !== 0) {
      console.error("[Zalo OAuth] Error getting user profile:", userData);
      return NextResponse.json(
        {
          success: false,
          message:
            userData.message || "Không thể lấy thông tin người dùng từ Zalo.",
        },
        { status: 400 }
      );
    }

    const userId = userData.id || "";
    const userName = userData.name || "Người dùng Zalo";
    const avatarUrl = userData.picture?.data?.url || "";

    const successResult = {
      success: true,
      data: {
        provider: "zalo",
        token: userId || accessToken,
        accessToken,
        email: `zalo_${userId}@gardeners.vn`,
        fullName: userName,
        avatarUrl,
      },
    };

    // Lưu vào cache
    tokenResponseCache.set(code, {
      data: successResult,
      timestamp: Date.now(),
    });

    return NextResponse.json(successResult);
  } catch (err: unknown) {
    console.error("[Zalo OAuth] Server Exception:", err);
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Lỗi xử lý xác thực Zalo.",
      },
      { status: 500 }
    );
  }
}
