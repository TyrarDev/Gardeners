"use client";

declare global {
  interface Window {
    FB?: any;
    fbAsyncInit?: () => void;
  }
}

export interface FacebookUserProfile {
  token: string;
  email: string;
  fullName: string;
  avatarUrl: string;
}

const FB_APP_ID =
  process.env.NEXT_PUBLIC_FACEBOOK_APP_ID || "1095908039722098";

/**
 * Khởi tạo Facebook Javascript SDK chính thức từ Meta
 */
export function initFacebookSdk(): Promise<any> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      return resolve(null);
    }

    if (window.FB) {
      return resolve(window.FB);
    }

    window.fbAsyncInit = function () {
      window.FB.init({
        appId: FB_APP_ID,
        cookie: true,
        xfbml: false,
        version: "v19.0",
      });
      resolve(window.FB);
    };

    if (!document.getElementById("facebook-jssdk")) {
      const js = document.createElement("script");
      js.id = "facebook-jssdk";
      js.src = "https://connect.facebook.net/vi_VN/sdk.js";
      js.async = true;
      js.defer = true;
      document.body.appendChild(js);
    }
  });
}

/**
 * Mở cửa sổ Popup Facebook Login CHÍNH THỨC của Facebook (facebook.com)
 * để người dùng chọn tài khoản và cấp quyền thực tế từ Facebook.
 */
export function loginWithFacebookSdk(): Promise<FacebookUserProfile> {
  return new Promise(async (resolve, reject) => {
    if (typeof window === "undefined") {
      return reject(new Error("Môi trường không hỗ trợ."));
    }

    try {
      const FB = await initFacebookSdk();

      if (!FB) {
        // Fallback mở trực tiếp trang Facebook OAuth Dialog
        return loginWithFacebookOAuthDialog().then(resolve).catch(reject);
      }

      FB.login(
        (response: any) => {
          if (response?.authResponse) {
            const accessToken = response.authResponse.accessToken;

            // Gọi Graph API chính thức để lấy thông tin tài khoản Facebook thật
            FB.api(
              "/me",
              { fields: "id,name,email,picture.width(200).height(200)" },
              (profile: any) => {
                if (!profile || profile.error) {
                  return reject(
                    new Error(
                      profile?.error?.message ||
                        "Không thể lấy thông tin tài khoản từ Facebook."
                    )
                  );
                }

                const email =
                  profile.email || `facebook_${profile.id}@gardeners.vn`;
                const fullName = profile.name || "Người dùng Facebook";
                const avatarUrl =
                  profile.picture?.data?.url ||
                  `https://graph.facebook.com/${profile.id}/picture?type=large`;

                resolve({
                  token: accessToken,
                  email,
                  fullName,
                  avatarUrl,
                });
              }
            );
          } else {
            // Người dùng đóng popup hoặc từ chối cấp quyền
            reject(new Error("USER_CANCELLED"));
          }
        },
        {
          scope: "public_profile,email",
          return_scopes: true,
          auth_type: "rerequest",
        }
      );
    } catch {
      // Fallback qua OAuth Dialog nếu SDK bị chặn bởi adblock
      loginWithFacebookOAuthDialog().then(resolve).catch(reject);
    }
  });
}

/**
 * Fallback: Mở Popup trực tiếp đến https://www.facebook.com/v19.0/dialog/oauth
 */
function loginWithFacebookOAuthDialog(): Promise<FacebookUserProfile> {
  return new Promise((resolve, reject) => {
    const width = 600;
    const height = 700;
    const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
    const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);

    const redirectUri = `${window.location.origin}/auth/oauth-callback`;
    const fbOAuthUrl = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${FB_APP_ID}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&scope=public_profile,email&response_type=token,granted_scopes&display=popup`;

    const popup = window.open(
      fbOAuthUrl,
      "FacebookOAuthLogin",
      `width=${width},height=${height},top=${top},left=${left},status=no,resizable=yes`
    );

    if (!popup) {
      return reject(
        new Error(
          "Trình duyệt đã chặn cửa sổ Popup. Vui lòng cho phép Popup từ trang web."
        )
      );
    }

    let isResolved = false;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === "FB_OAUTH_SUCCESS") {
        isResolved = true;
        window.removeEventListener("message", handleMessage);
        clearInterval(timer);
        resolve(event.data.data as FacebookUserProfile);
      } else if (event.data?.type === "FB_OAUTH_CANCEL") {
        isResolved = true;
        window.removeEventListener("message", handleMessage);
        clearInterval(timer);
        reject(new Error("USER_CANCELLED"));
      }
    };

    window.addEventListener("message", handleMessage);

    const timer = setInterval(() => {
      if (popup.closed) {
        clearInterval(timer);
        window.removeEventListener("message", handleMessage);
        if (!isResolved) {
          reject(new Error("USER_CANCELLED"));
        }
      }
    }, 500);
  });
}
