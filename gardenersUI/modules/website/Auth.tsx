"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Sprout,
  Mail,
  Lock,
  User,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  KeyRound,
  Fingerprint,
  Home,
} from "lucide-react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Checkbox from "@/components/ui/Checkbox";
import SocialButton, { SocialProvider } from "@/components/ui/SocialButton";
import { toast } from "@/components/ui/Toast";
import { useAuthStore } from "@/stores/useAuthStore";
import { openOAuthPopup } from "@/lib/oauth";
import { loginWithFacebookSdk } from "@/lib/facebookSdk";
import UnlockAccountModal from "@/components/modals/UnlockAccountModal";
import { usePublicSettingsQuery } from "@/hooks/useSettingsQuery";

type AuthTab = "login" | "register" | "forgot" | "activate";

export const Auth: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [loading, setLoading] = useState(false);
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [unlockModalEmail, setUnlockModalEmail] = useState("");

  const { data: publicSettings } = usePublicSettingsQuery();
  const googleEnabled = publicSettings?.oauthGoogleEnabled ?? true;
  const facebookEnabled = publicSettings?.oauthFacebookEnabled ?? true;
  const zaloEnabled = publicSettings?.oauthZaloEnabled ?? true;
  const hasAnySocial = googleEnabled || facebookEnabled || zaloEnabled;
  const minPasswordLength =
    typeof publicSettings?.minPasswordLength === "number" && publicSettings.minPasswordLength >= 6
      ? publicSettings.minPasswordLength
      : 8;
  const requireStrongPassword = publicSettings?.requireStrongPassword ?? true;

  const validatePasswordByPolicy = (pwd: string, fieldLabel = "Mật khẩu"): string | null => {
    if (pwd.length < minPasswordLength) {
      return `${fieldLabel} phải chứa ít nhất ${minPasswordLength} ký tự.`;
    }
    if (requireStrongPassword && (!/[A-Z]/.test(pwd) || !/[a-z]/.test(pwd) || !/\d/.test(pwd))) {
      return `${fieldLabel} phải bao gồm ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số.`;
    }
    return null;
  };

  // Map tabs to horizontal slider index (0: Login, 1: Register, 2: Forgot, 3: Activate)
  const getTabIndex = (tab: AuthTab): number => {
    switch (tab) {
      case "login":
        return 0;
      case "register":
        return 1;
      case "forgot":
        return 2;
      case "activate":
        return 3;
      default:
        return 0;
    }
  };

  const tabIndex = getTabIndex(activeTab);

  // Dynamic card height measurement refs & overflow container ref
  const containerRef = useRef<HTMLDivElement>(null);
  const tab0Ref = useRef<HTMLDivElement>(null);
  const tab1Ref = useRef<HTMLDivElement>(null);
  const tab2Ref = useRef<HTMLDivElement>(null);
  const tab3Ref = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState<number | undefined>(undefined);

  // Refs tự động focus ô nhập đầu tiên khi vào trang hoặc chuyển tab
  const loginIdentifierRef = useRef<HTMLInputElement>(null);
  const loginPasswordRef = useRef<HTMLInputElement>(null);
  const registerNameRef = useRef<HTMLInputElement>(null);
  const forgotEmailRef = useRef<HTMLInputElement>(null);
  const forgotOtpRef = useRef<HTMLInputElement>(null);
  const activateEmailRef = useRef<HTMLInputElement>(null);
  const activateOtpRef = useRef<HTMLInputElement>(null);

  // Hỗ trợ đọc tab từ query param (ví dụ: /auth?tab=register)
  useEffect(() => {
    if (typeof window !== "undefined" && (pathname === "/auth" || pathname === "/login")) {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as AuthTab | null;
      if (
        tabParam === "register" ||
        tabParam === "forgot" ||
        tabParam === "activate" ||
        tabParam === "login"
      ) {
        setActiveTab(tabParam);
      }
    }
  }, [pathname]);

  const switchTab = (newTab: AuthTab) => {
    setActiveTab(newTab);
    setErrors({});
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", newTab);
      window.history.replaceState(null, "", url.toString());
    } catch {}
  };

  // ==========================================
  // FORM STATES
  // ==========================================
  // 1. Login State
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginRemember, setLoginRemember] = useState(true);

  // 2. Register State
  const [regFullName, setRegFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [regTerms, setRegTerms] = useState(true);

  // 3. Activation / Verify Email State
  const [actEmail, setActEmail] = useState("");
  const [actCode, setActCode] = useState("");

  // 4. Forgot Password State (Step 1: Email, Step 2: Code + New Pass)
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotCode, setForgotCode] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotRevokeOthers, setForgotRevokeOthers] = useState(true);

  // Tự động đặt con trỏ (autofocus) vào ô nhập đầu tiên của từng màn hình/bước
  useEffect(() => {
    if (pathname && pathname !== "/auth" && pathname !== "/login") return;

    const focusActiveInput = () => {
      let target: HTMLInputElement | null = null;
      if (activeTab === "login") {
        target = loginIdentifierRef.current?.value
          ? loginPasswordRef.current
          : loginIdentifierRef.current;
      } else if (activeTab === "register") {
        target = registerNameRef.current;
      } else if (activeTab === "forgot") {
        target = forgotStep === 1 ? forgotEmailRef.current : forgotOtpRef.current;
      } else if (activeTab === "activate") {
        target = activateEmailRef.current?.value
          ? activateOtpRef.current
          : activateEmailRef.current;
      }

      const activeEl = document.activeElement;
      const alreadyInsideForm =
        target &&
        (activeEl === target ||
          (activeEl instanceof HTMLInputElement && Boolean(target.form?.contains(activeEl))));

      if (target && !alreadyInsideForm) {
        target.focus({ preventScroll: true });
      }
      if (containerRef.current) {
        containerRef.current.scrollLeft = 0;
      }
    };

    const rafId = requestAnimationFrame(focusActiveInput);
    const timerId = setTimeout(focusActiveInput, 120);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [activeTab, forgotStep, pathname]);

  // Use centralized Zustand Auth Store for all API operations
  const {
    login: storeLogin,
    register: storeRegister,
    verifyEmail: storeVerifyEmail,
    resendCode: storeResendCode,
    forgotPassword: storeForgotPassword,
    resetPassword: storeResetPassword,
    socialLogin: storeSocialLogin,
    fetchAuthBanner: storeFetchAuthBanner,
    authBanner: storeAuthBanner,
  } = useAuthStore();

  const [authBanner, setAuthBanner] = useState("/images/auth_bg.jpg");

  useEffect(() => {
    storeFetchAuthBanner().then((url) => {
      if (url) setAuthBanner(url);
    });
  }, [storeFetchAuthBanner]);

  // ==========================================
  // ERROR STATES (DISPLAYED BENEATH INPUTS)
  // ==========================================
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        // Nếu trước đó bị lỗi đăng nhập sai thông tin, khi gõ lại ô nào cũng xóa lỗi cả 2 ô
        if (field === "loginIdentifier" || field === "loginPassword") {
          delete next.loginIdentifier;
          delete next.loginPassword;
        }
        return next;
      });
    }
  };

  // Dynamic card height calculation based on active tab
  useEffect(() => {
    const refs = [tab0Ref, tab1Ref, tab2Ref, tab3Ref];
    const updateHeight = () => {
      // Đảm bảo không bị trình duyệt cuộn ngang container khi focus
      if (containerRef.current) {
        containerRef.current.scrollLeft = 0;
      }
      const activeEl = refs[tabIndex]?.current;
      if (activeEl && activeEl.offsetHeight > 0) {
        setContainerHeight(activeEl.offsetHeight);
      }
    };
    updateHeight();
    const timer = setTimeout(updateHeight, 50);
    const timer2 = setTimeout(updateHeight, 200);
    window.addEventListener("resize", updateHeight);
    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
      window.removeEventListener("resize", updateHeight);
    };
  }, [tabIndex, forgotStep, errors]);

  // ==========================================
  // VALIDATION HELPERS
  // ==========================================
  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePhone = (phone: string) => {
    const re = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    return re.test(phone.replace(/\s+/g, ""));
  };

  // ==========================================
  // 1. HANDLE LOGIN
  // ==========================================
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!loginIdentifier.trim()) {
      newErrors.loginIdentifier = "Vui lòng nhập địa chỉ email hoặc số điện thoại.";
    }
    if (!loginPassword) {
      newErrors.loginPassword = "Vui lòng nhập mật khẩu.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Vui lòng kiểm tra lại thông tin đăng nhập.");
      return;
    }

    setLoading(true);
    try {
      const res = await storeLogin({
        usernameOrEmail: loginIdentifier.trim(),
        password: loginPassword,
      });

      const data = res.data;

      // Nếu tài khoản đang bị vô hiệu hóa -> mở Modal hỏi mở khóa tài khoản
      if (data?.isAccountDisabled) {
        setUnlockModalEmail(data.email || loginIdentifier.trim());
        setIsUnlockModalOpen(true);
        return;
      }

      if (res.status >= 400 && !data?.requiresActivation) {
        const errorMsg = data?.message || "Tài khoản hoặc mật khẩu không chính xác.";
        toast.error("Đăng nhập thất bại", errorMsg);
        // Bảo mật chống Brute Force / User Enumeration: Đỏ cả 2 ô tài khoản và mật khẩu
        setErrors({
          loginIdentifier: "Tài khoản hoặc mật khẩu không chính xác.",
          loginPassword: "Tài khoản hoặc mật khẩu không chính xác.",
        });
        return;
      }

      // If user registered but not activated yet -> slide smoothly to activation screen!
      if (data?.requiresActivation) {
        toast.warning("Tài khoản chưa kích hoạt", data.message);
        setActEmail(data.email || loginIdentifier);
        switchTab("activate");
        return;
      }

      // Success
      toast.success("Đăng nhập thành công!", `Chào mừng ${data.user?.fullName || "bạn"} trở lại Gardeners.`);
      setTimeout(() => {
        const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
        const redirectParam = searchParams?.get("redirect");
        const isAdmin = data.user?.role?.toLowerCase() === "admin";
        const targetUrl = redirectParam || (isAdmin ? "/admin" : "/?welcome=1");
        router.push(targetUrl);
      }, 700);
    } catch {
      toast.error("Lỗi kết nối", "Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 2. HANDLE REGISTER
  // ==========================================
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!regFullName.trim()) {
      newErrors.regFullName = "Vui lòng nhập họ và tên của bạn.";
    }
    if (!regEmail.trim()) {
      newErrors.regEmail = "Vui lòng nhập địa chỉ email.";
    } else if (!validateEmail(regEmail.trim())) {
      newErrors.regEmail = "Địa chỉ email không đúng định dạng.";
    }

    if (!regPhone.trim()) {
      newErrors.regPhone = "Vui lòng nhập số điện thoại.";
    } else if (!validatePhone(regPhone.trim())) {
      newErrors.regPhone = "Số điện thoại không hợp lệ (gồm 10 số, ví dụ 0912345678).";
    }

    if (!regPassword) {
      newErrors.regPassword = "Vui lòng nhập mật khẩu.";
    } else {
      const pwdErr = validatePasswordByPolicy(regPassword, "Mật khẩu");
      if (pwdErr) newErrors.regPassword = pwdErr;
    }

    if (!regConfirmPassword) {
      newErrors.regConfirmPassword = "Vui lòng xác nhận lại mật khẩu.";
    } else if (regPassword !== regConfirmPassword) {
      newErrors.regConfirmPassword = "Mật khẩu xác nhận không trùng khớp.";
    }

    if (!regTerms) {
      newErrors.regTerms = "Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Vui lòng hoàn thành đúng các thông tin đăng ký.");
      return;
    }

    setLoading(true);
    try {
      const res = await storeRegister({
        fullName: regFullName.trim(),
        email: regEmail.trim(),
        phoneNumber: regPhone.trim(),
        password: regPassword,
        confirmPassword: regConfirmPassword,
      });

      const data = res.data;

      if (res.status >= 400) {
        toast.error("Đăng ký không thành công", data?.message || "Vui lòng thử lại.");
        if (data?.message?.includes("email")) {
          setErrors({ regEmail: data.message });
        } else if (data?.message?.includes("thoại")) {
          setErrors({ regPhone: data.message });
        }
        return;
      }

      // Success -> Slide to Email Activation Screen!
      toast.success("Đăng ký thành công!", data?.message || "Chúng tôi đã gửi mã xác thực đến email của bạn.");
      setActEmail(regEmail.trim());
      switchTab("activate");
    } catch {
      toast.error("Lỗi kết nối", "Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 3. HANDLE ACTIVATE EMAIL
  // ==========================================
  const handleActivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!actEmail.trim()) {
      newErrors.actEmail = "Vui lòng nhập địa chỉ email cần kích hoạt.";
    }
    if (!actCode.trim()) {
      newErrors.actCode = "Vui lòng nhập mã xác thực OTP.";
    } else if (actCode.trim().length !== 6) {
      newErrors.actCode = "Mã xác thực gồm 6 chữ số.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await storeVerifyEmail({
        email: actEmail.trim(),
        code: actCode.trim(),
      });

      const data = res.data;

      if (res.status >= 400) {
        toast.error("Kích hoạt thất bại", data?.message || "Mã xác thực không hợp lệ.");
        setErrors({ actCode: data?.message || "Mã xác thực không hợp lệ hoặc đã hết hạn." });
        return;
      }

      toast.success("Kích hoạt thành công!", "Tài khoản của bạn đã sẵn sàng sử dụng.");

      // Slide back to login screen with email filled
      setLoginIdentifier(actEmail.trim());
      switchTab("login");
    } catch {
      toast.error("Lỗi", "Không thể kích hoạt tài khoản. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!actEmail.trim()) {
      setErrors({ actEmail: "Vui lòng nhập email để nhận lại mã." });
      return;
    }

    try {
      const res = await storeResendCode({ email: actEmail.trim() });
      toast.info("Đã gửi mã mới", res.data?.message || "Vui lòng kiểm tra hộp thư đến hoặc mục spam.");
    } catch {
      toast.error("Lỗi", "Không thể gửi lại mã vào lúc này.");
    }
  };

  // ==========================================
  // 4. HANDLE FORGOT PASSWORD
  // ==========================================
  const handleForgotStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setErrors({ forgotEmail: "Vui lòng nhập email đã đăng ký." });
      return;
    }
    if (!validateEmail(forgotEmail.trim())) {
      setErrors({ forgotEmail: "Địa chỉ email không đúng định dạng." });
      return;
    }

    setLoading(true);
    try {
      const res = await storeForgotPassword({ email: forgotEmail.trim() });
      const data = res.data;

      if (res.status >= 400) {
        toast.error("Không tìm thấy", data?.message || "Email không tồn tại trong hệ thống.");
        setErrors({ forgotEmail: data?.message || "Email không tồn tại trong hệ thống." });
        return;
      }

      toast.success("Đã gửi mã xác thực", "Vui lòng kiểm tra email và nhập mã vào bên dưới.");
      setForgotStep(2);
    } catch {
      toast.error("Lỗi kết nối", "Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!forgotCode.trim()) {
      newErrors.forgotCode = "Vui lòng nhập mã xác thực OTP 6 số.";
    }
    if (!forgotNewPassword) {
      newErrors.forgotNewPassword = "Vui lòng nhập mật khẩu mới.";
    } else {
      const pwdErr = validatePasswordByPolicy(forgotNewPassword, "Mật khẩu mới");
      if (pwdErr) newErrors.forgotNewPassword = pwdErr;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      newErrors.forgotConfirmPassword = "Mật khẩu xác nhận không trùng khớp.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await storeResetPassword({
        email: forgotEmail.trim(),
        code: forgotCode.trim(),
        newPassword: forgotNewPassword,
        confirmPassword: forgotConfirmPassword,
        revokeOtherDevices: forgotRevokeOthers,
      });

      const data = res.data;
      if (res.status >= 400) {
        toast.error("Đổi mật khẩu thất bại", data?.message || "Mã xác thực không hợp lệ.");
        setErrors({ forgotCode: data?.message || "Mã xác thực không hợp lệ hoặc đã hết hạn." });
        return;
      }

      // Success -> slide back to Login screen!
      toast.success("Thành công!", "Đổi mật khẩu thành công. Vui lòng đăng nhập với mật khẩu mới.");
      setLoginIdentifier(forgotEmail.trim());
      setForgotStep(1);
      switchTab("login");
    } catch {
      toast.error("Lỗi", "Không thể đặt lại mật khẩu lúc này.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 5. HANDLE SOCIAL & PASSKEY LOGIN
  // ==========================================
  const handleSocialLogin = async (provider: SocialProvider) => {
    if (provider === "passkey") {
      // 1. Kiểm tra trạng thái đã bật tính năng Passkey trong localStorage chưa
      const isPasskeyEnabled =
        typeof window !== "undefined" &&
        localStorage.getItem("gardeners_passkey_enabled") === "true";

      if (!isPasskeyEnabled) {
        toast.warning(
          "Tính năng chưa được kích hoạt",
          "Tính năng đăng nhập bằng Passkey chưa được kích hoạt trên thiết bị này. Vui lòng đăng nhập bằng mật khẩu hoặc mạng xã hội rồi bật Passkey trong phần cài đặt tài khoản."
        );
        return;
      }

      // 2. Kiểm tra hỗ trợ phần cứng WebAuthn của trình duyệt
      if (typeof window === "undefined" || !window.PublicKeyCredential || !navigator.credentials?.get) {
        toast.warning(
          "Không hỗ trợ",
          "Trình duyệt hoặc hệ điều hành hiện tại chưa hỗ trợ chuẩn WebAuthn Passkey."
        );
        return;
      }

      toast.info("Đăng nhập bằng Passkey", "Đang mở cửa sổ xác thực Windows Hello / sinh trắc học...");

      try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        // Kích hoạt cửa sổ xác thực sinh trắc học / Windows Hello chính thức của OS
        const credential = (await navigator.credentials.get({
          publicKey: {
            challenge,
            rpId: window.location.hostname,
            userVerification: "preferred",
            timeout: 60000,
          },
        })) as PublicKeyCredential | null;

        if (!credential || !credential.id) {
          toast.error("Xác thực thất bại", "Không nhận được phản hồi Passkey từ thiết bị.");
          return;
        }

        // Gửi credential.id thu được từ Windows Hello lên hệ thống để xác thực
        const res = await storeSocialLogin({
          provider: "passkey",
          token: credential.id,
        });

        if (res.status === 200 && res.data?.success) {
          toast.success("Xác thực Passkey thành công!", "Chào mừng bạn đã đăng nhập.");
          router.push("/?welcome=1");
        } else if (res.data?.isAccountDisabled) {
          setUnlockModalEmail(res.data.email || "");
          setIsUnlockModalOpen(true);
        } else {
          toast.error(
            "Đăng nhập thất bại",
            res.data?.message || "Khóa Passkey này chưa được liên kết với tài khoản trên hệ thống."
          );
        }
      } catch (err: unknown) {
        const error = err as Error;
        console.warn("[WebAuthn] navigator.credentials.get error:", error);

        if (error.name === "NotAllowedError") {
          toast.error(
            "Chưa có Passkey trên thiết bị",
            "Thiết bị của bạn chưa có khóa Passkey nào cho trang web này, hoặc bạn đã hủy xác thực. Hãy đăng nhập bằng mật khẩu và vào mục Tài khoản để tạo Passkey trước."
          );
        } else if (error.name === "SecurityError") {
          toast.error(
            "Lỗi tên miền",
            `Tên miền ${window.location.hostname} không khớp với tên miền đã đăng ký khóa Passkey.`
          );
        } else {
          toast.error(
            "Lỗi xác thực",
            error.message || "Không thể hoàn tất xác thực sinh trắc học trên thiết bị."
          );
        }
      }
      return;
    }

    // 1. Đăng nhập Facebook chính thức bằng Facebook SDK và App ID
    if (provider === "facebook") {
      toast.info("Facebook", "Đang mở cửa sổ đăng nhập chính thức từ Facebook...");
      try {
        const payload = await loginWithFacebookSdk();
        toast.info("Đang xác thực", `Đang đăng nhập với tài khoản ${payload.fullName}...`);

        const res = await storeSocialLogin({
          provider: "facebook",
          token: payload.token,
          email: payload.email,
          fullName: payload.fullName,
          avatarUrl: payload.avatarUrl,
        });

        const data = res.data;
        if (data?.isAccountDisabled) {
          setUnlockModalEmail(data.email || payload.email || "");
          setIsUnlockModalOpen(true);
          return;
        }

        if (res.status >= 400) {
          toast.error(
            "Đăng nhập thất bại",
            data?.message || "Không thể đăng nhập bằng tài khoản Facebook này."
          );
          return;
        }

        toast.success(
          "Đăng nhập Facebook thành công!",
          `Chào mừng ${payload.fullName} quay trở lại Gardeners.`
        );
        setTimeout(() => router.push("/?welcome=1"), 700);
      } catch (err: any) {
        if (err?.message === "USER_CANCELLED") {
          toast.info("Đã hủy", "Bạn đã đóng cửa sổ đăng nhập Facebook.");
        } else {
          toast.error("Lỗi Facebook", err?.message || "Không thể kết nối đến Facebook.");
        }
      }
      return;
    }

    // 2. Kiểm tra Zalo: Giống như Passkey, chỉ hoạt động khi đã liên kết trên thiết bị này qua localStorage
    if (provider === "zalo") {
      const isZaloLinked =
        typeof window !== "undefined" &&
        localStorage.getItem("gardeners_zalo_linked") === "true";

      if (!isZaloLinked) {
        toast.warning(
          "Tính năng chưa được kích hoạt",
          "Tài khoản Zalo chưa được liên kết trên thiết bị này. Vui lòng đăng nhập bằng mật khẩu hoặc Google, sau đó vào mục Cài đặt tài khoản -> Phương thức đăng nhập để liên kết Zalo trước."
        );
        return;
      }
    }

    // 3. Các nhà cung cấp khác (Google, Zalo)
    const providerNames: Record<string, string> = {
      google: "Google",
      zalo: "Zalo",
    };
    const name = providerNames[provider] || provider;

    toast.info(
      `Đăng nhập ${name}`,
      "Đang mở cửa sổ chọn tài khoản và cấp quyền..."
    );

    openOAuthPopup({
      provider: provider as "google" | "zalo",
      onSuccess: async (payload) => {
        toast.info("Đang xác thực", `Đang đăng nhập với ${payload.fullName}...`);
        try {
          const res = await storeSocialLogin({
            provider: payload.provider,
            token: payload.token,
            email: payload.email,
            fullName: payload.fullName,
            avatarUrl: payload.avatarUrl,
          });
          const data = res.data;
          if (data?.isAccountDisabled) {
            setUnlockModalEmail(data.email || payload.email || "");
            setIsUnlockModalOpen(true);
            return;
          }

          if (res.status >= 400 || !data?.success) {
            toast.error(
              "Đăng nhập thất bại",
              data?.message || `Không thể đăng nhập qua ${name}.`
            );
            return;
          }

          if (payload.provider === "zalo") {
            localStorage.setItem("gardeners_zalo_linked", "true");
          }

          toast.success(
            `Đăng nhập ${name} thành công!`,
            `Chào mừng ${payload.fullName} quay trở lại Gardeners.`
          );
          setTimeout(() => router.push("/?welcome=1"), 700);
        } catch {
          toast.error("Lỗi xác thực", `Không thể kết nối đến máy chủ.`);
        }
      },
      onCancel: () => {
        toast.info(
          "Đã hủy đăng nhập",
          `Bạn đã đóng cửa sổ đăng nhập ${name}.`
        );
      },
      onError: (err) => {
        toast.error("Không thể mở cửa sổ", err);
      },
    });
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center lg:justify-end p-4 sm:p-8 lg:p-14 overflow-hidden bg-zinc-950">
      {/* ========================================================= */}
      {/* 0. FLOATING "VỀ TRANG CHỦ" BUTTON (GÓC TRÊN BÊN TRÁI) */}
      {/* ========================================================= */}
      <Link
        href="/"
        className="absolute top-5 left-5 sm:top-8 sm:left-10 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-black/40 hover:bg-black/60 text-white/90 hover:text-white backdrop-blur-md border border-white/15 text-xs sm:text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-xl group cursor-pointer"
        title="Quay lại trang chủ Gardeners"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        <span>Về trang chủ</span>
      </Link>

      {/* ========================================================= */}
      {/* 1. FULL-BLEED DRAMATIC ADOBE-STYLE BOTANICAL BACKGROUND */}
      {/* ========================================================= */}
      <div
        style={{
          backgroundImage: `url('${authBanner}')`,
          backgroundPosition: "left center",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
        }}
        className="absolute inset-0 w-full h-full pointer-events-none transition-all duration-700"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-black/80 lg:to-black/35" />
      </div>

      {/* ========================================================= */}
      {/* 2. LEFT SIDE BRAND TITLE & SLOGAN (BẤM ĐỂ VỀ TRANG CHỦ) */}
      {/* ========================================================= */}
      <Link
        href="/"
        title="Quay lại trang chủ"
        className="hidden lg:flex flex-col absolute left-16 bottom-20 z-10 max-w-lg text-white select-none group cursor-pointer hover:opacity-95 transition-opacity"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-zinc-950 shadow-xl shadow-black/50 group-hover:scale-105 transition-transform">
            <Sprout className="w-7 h-7 stroke-[2.5]" />
          </div>
          <span className="text-4xl font-black tracking-tight text-white drop-shadow-md">
            Gardeners
          </span>
        </div>
        <p className="text-xl font-light text-zinc-200 drop-shadow-sm pl-1">
          Đăng nhập hoặc tạo tài khoản mới
        </p>
        <p className="text-xs text-emerald-400/90 font-medium pl-1 mt-2">
          Nâng niu mầm xanh – Đồng hành cùng mọi khu vườn Việt Nam
        </p>
      </Link>

      {/* ========================================================= */}
      {/* 3. ADOBE-STYLE AUTH CARD - MỞ RỘNG CHIỀU NGANG RỘNG RÃI */}
      {/* ========================================================= */}
      <div className="relative z-20 w-full max-w-[500px] sm:max-w-[530px] rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] p-7 sm:p-10 backdrop-blur-xl transition-all duration-300">
        {/* Nút về trang chủ ở góc phải của card */}
        <Link
          href="/"
          title="Trở về trang chủ"
          className="absolute top-5 right-5 sm:top-7 sm:right-7 p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all z-30 group flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
        >
          <Home className="w-4 h-4 group-hover:scale-110 transition-transform text-emerald-600 dark:text-emerald-400" />
          <span className="hidden sm:inline text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200">Trang chủ</span>
        </Link>
        {/* HORIZONTAL CAROUSEL SLIDING TRACK CÓ DYNAMIC HEIGHT TỰ ĐỘNG ÔM NỘI DUNG */}
        <div
          ref={containerRef}
          className="relative overflow-hidden w-full transition-[height] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            height: containerHeight ? `${containerHeight}px` : undefined,
          }}
        >
          <div
            className="flex w-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] items-start"
            style={{
              transform: `translateX(-${tabIndex * 100}%)`,
            }}
          >
            {/* ----------------------------------------------------- */}
            {/* SCREEN 0: ĐĂNG NHẬP (SIGN IN) */}
            {/* ----------------------------------------------------- */}
            <div
              ref={tab0Ref}
              inert={tabIndex !== 0}
              className={`w-full shrink-0 transition-opacity duration-300 px-1 py-1 ${tabIndex === 0 ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
            >
              {/* Header */}
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Đăng nhập
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                  Bạn mới tham gia?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("register")}
                    className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Tạo tài khoản ngay
                  </button>
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <Input
                  ref={loginIdentifierRef}
                  autoFocus={tabIndex === 0}
                  label="Email hoặc số điện thoại"
                  placeholder="name@example.com hoặc 0912345678"
                  value={loginIdentifier}
                  onChange={(e) => {
                    setLoginIdentifier(e.target.value);
                    clearError("loginIdentifier");
                  }}
                  error={errors.loginIdentifier}
                  leftIcon={<Mail className="w-4 h-4" />}
                  required
                />

                <Input
                  ref={loginPasswordRef}
                  label="Mật khẩu"
                  placeholder="Nhập mật khẩu tài khoản"
                  isPassword
                  value={loginPassword}
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    clearError("loginPassword");
                  }}
                  error={errors.loginPassword}
                  leftIcon={<Lock className="w-4 h-4" />}
                  required
                />

                <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
                  <Checkbox
                    label="Ghi nhớ đăng nhập"
                    checked={loginRemember}
                    onChange={(e) => setLoginRemember(e.target.checked)}
                  />

                  <button
                    type="button"
                    onClick={() => switchTab("forgot")}
                    className="text-xs sm:text-sm text-emerald-600 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
                  >
                    Quên mật khẩu?
                  </button>
                </div>

                <div className="pt-3">
                  <Button
                    type="submit"
                    loading={loading}
                    className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-md shadow-emerald-950/20 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Đăng nhập
                  </Button>
                </div>
              </form>

              {/* Or Divider */}
              <div className="relative my-6 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
                </div>
                <span className="relative px-3 bg-white dark:bg-zinc-900 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Hoặc
                </span>
              </div>

              {/* CÁC NÚT MẠNG XÃ HỘI (ẨN NẾU TẮT TRONG CẤU HÌNH HỆ THỐNG) & PASSKEY */}
              <div className="space-y-2.5">
                {googleEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("google")}
                    className="w-full h-11 px-4 rounded-full border border-zinc-200 dark:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-all flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99]"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Tiếp tục với Google</span>
                  </button>
                )}

                {facebookEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("facebook")}
                    className="w-full h-11 px-4 rounded-full border border-zinc-200 dark:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-all flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99]"
                  >
                    <svg className="w-4 h-4 shrink-0 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                    <span>Tiếp tục với Facebook</span>
                  </button>
                )}

                {zaloEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("zalo")}
                    className="w-full h-11 px-4 rounded-full border border-zinc-200 dark:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-all flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99]"
                  >
                    <div className="w-4 h-4 rounded-full bg-[#0068FF] text-white flex items-center justify-center font-bold text-[9px] shrink-0">
                      Z
                    </div>
                    <span>Tiếp tục với Zalo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSocialLogin("passkey")}
                  className="w-full h-11 px-4 rounded-full border border-zinc-200 dark:border-zinc-700/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-all flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 cursor-pointer shadow-2xs hover:shadow-xs active:scale-[0.99]"
                >
                  <Fingerprint className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Đăng nhập bằng Passkey (Sinh trắc học)</span>
                </button>
              </div>

              {/* Help footer */}
              <div className="pt-6 text-center">
                <button
                  type="button"
                  onClick={() => switchTab("forgot")}
                  className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 underline cursor-pointer"
                >
                  Cần trợ giúp đăng nhập?
                </button>
              </div>
            </div>

            {/* ----------------------------------------------------- */}
            {/* SCREEN 1: TẠO TÀI KHOẢN MỚI (CREATE AN ACCOUNT) */}
            {/* ----------------------------------------------------- */}
            <div
              ref={tab1Ref}
              inert={tabIndex !== 1}
              className={`w-full shrink-0 transition-opacity duration-300 px-1 py-1 ${tabIndex === 1 ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
            >
              {/* Header */}
              <div className="mb-5">
                <span className="text-[11px] font-semibold text-zinc-400 block mb-0.5">
                  Bước 1 trên 2
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Tạo tài khoản mới
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                  Đã có tài khoản?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Đăng nhập ngay
                  </button>
                </p>
              </div>

              {/* Quick Social Buttons row (Đồng bộ bật/tắt theo cấu hình hệ thống) */}
              <div className="flex items-center justify-center gap-3.5 pb-4 border-b border-zinc-100 dark:border-zinc-800">
                {googleEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("google")}
                    title="Đăng ký nhanh bằng Google"
                    className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer transition-all hover:scale-105 active:scale-95"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                  </button>
                )}

                {facebookEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("facebook")}
                    title="Đăng ký nhanh bằng Facebook"
                    className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer transition-all hover:scale-105 active:scale-95"
                  >
                    <svg className="w-4 h-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </button>
                )}

                {zaloEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSocialLogin("zalo")}
                    title="Đăng ký nhanh bằng Zalo"
                    className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer transition-all hover:scale-105 active:scale-95"
                  >
                    <div className="w-4 h-4 rounded-full bg-[#0068FF] text-white flex items-center justify-center font-bold text-[9px]">
                      Z
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSocialLogin("passkey")}
                  title="Đăng ký nhanh bằng Passkey"
                  className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-700 flex items-center justify-center hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer transition-all hover:scale-105 active:scale-95"
                >
                  <Fingerprint className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </button>
              </div>

              {/* Form with all fields checked */}
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5 pt-3">
                <Input
                  ref={registerNameRef}
                  autoFocus={tabIndex === 1}
                  label="Họ và tên"
                  placeholder="Ví dụ: Nguyễn Văn An"
                  value={regFullName}
                  onChange={(e) => {
                    setRegFullName(e.target.value);
                    clearError("regFullName");
                  }}
                  error={errors.regFullName}
                  leftIcon={<User className="w-4 h-4" />}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Địa chỉ Email"
                    placeholder="name@example.com"
                    type="email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      clearError("regEmail");
                    }}
                    error={errors.regEmail}
                    leftIcon={<Mail className="w-4 h-4" />}
                    required
                  />

                  <Input
                    label="Số điện thoại"
                    placeholder="0912345678"
                    type="tel"
                    value={regPhone}
                    onChange={(e) => {
                      setRegPhone(e.target.value);
                      clearError("regPhone");
                    }}
                    error={errors.regPhone}
                    leftIcon={<Phone className="w-4 h-4" />}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <Input
                    label="Mật khẩu"
                    placeholder={`Tối thiểu ${minPasswordLength} ký tự`}
                    isPassword
                    value={regPassword}
                    onChange={(e) => {
                      setRegPassword(e.target.value);
                      clearError("regPassword");
                    }}
                    error={errors.regPassword}
                    leftIcon={<Lock className="w-4 h-4" />}
                    required
                  />

                  <Input
                    label="Xác nhận mật khẩu"
                    placeholder="Nhập lại mật khẩu"
                    isPassword
                    value={regConfirmPassword}
                    onChange={(e) => {
                      setRegConfirmPassword(e.target.value);
                      clearError("regConfirmPassword");
                    }}
                    error={errors.regConfirmPassword}
                    leftIcon={<Lock className="w-4 h-4" />}
                    required
                  />
                </div>

                <div className="pt-1">
                  <Checkbox
                    id="reg-terms"
                    label={
                      <span>
                        Tôi đồng ý với{" "}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                          Điều khoản dịch vụ
                        </span>{" "}
                        và{" "}
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline">
                          Chính sách bảo mật
                        </span>
                      </span>
                    }
                    checked={regTerms}
                    onChange={(e) => {
                      setRegTerms(e.target.checked);
                      clearError("regTerms");
                    }}
                    error={errors.regTerms}
                  />
                </div>

                <div className="pt-4 flex flex-col items-center gap-2.5">
                  <Button
                    type="submit"
                    loading={loading}
                    className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-md shadow-emerald-950/20 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Đăng ký tài khoản
                  </Button>
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                  >
                    ← Quay lại đăng nhập
                  </button>
                </div>
              </form>
            </div>

            {/* ----------------------------------------------------- */}
            {/* SCREEN 2: QUÊN MẬT KHẨU (FORGOT PASSWORD) */}
            {/* ----------------------------------------------------- */}
            <div
              ref={tab2Ref}
              inert={tabIndex !== 2}
              className={`w-full shrink-0 transition-opacity duration-300 px-1 py-1 ${tabIndex === 2 ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
            >
              {/* Header with decorative badge */}
              <div className="mb-6">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3.5 shadow-xs">
                  <KeyRound className="w-5 h-5 stroke-[2.25]" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                  {forgotStep === 1 ? "Khôi phục mật khẩu" : "Thiết lập mật khẩu mới"}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                  {forgotStep === 1
                    ? "Nhập địa chỉ email của bạn để nhận mã xác thực 6 số."
                    : `Nhập mã xác thực 6 số đã gửi tới ${forgotEmail} và tạo mật khẩu mới.`}
                </p>
              </div>

              {forgotStep === 1 ? (
                <form onSubmit={handleForgotStep1Submit} className="space-y-4">
                  <Input
                    ref={forgotEmailRef}
                    autoFocus={tabIndex === 2 && forgotStep === 1}
                    label="Địa chỉ email tài khoản"
                    placeholder="name@example.com"
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => {
                      setForgotEmail(e.target.value);
                      clearError("forgotEmail");
                    }}
                    error={errors.forgotEmail}
                    leftIcon={<Mail className="w-4 h-4" />}
                    required
                  />

                  <div className="pt-4 flex flex-col items-center gap-2.5">
                    <Button
                      type="submit"
                      loading={loading}
                      className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-md shadow-emerald-950/20 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      Gửi mã xác thực
                    </Button>
                    <button
                      type="button"
                      onClick={() => switchTab("login")}
                      className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                    >
                      ← Quay lại đăng nhập
                    </button>
                  </div>

                  {/* Thẻ hướng dẫn & cam kết bảo mật (làm trang đầy đủ, sang trọng, không bị trống) */}
                  <div className="mt-5 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400 space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>Quy trình bảo mật tài khoản</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                      Hệ thống sẽ gửi mã OTP gồm 6 chữ số tới hộp thư của bạn để xác thực. Mã có hiệu lực trong 5 phút.
                    </p>
                    <div className="pt-1.5 flex items-center justify-between text-[11px] text-zinc-400 border-t border-zinc-200/60 dark:border-zinc-700/60">
                      <span>Cần trợ giúp trực tiếp?</span>
                      <a href="tel:19008888" className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline">
                        Gọi 1900 8888 (Miễn phí)
                      </a>
                    </div>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleForgotStep2Submit} className="space-y-3.5">
                  <Input
                    ref={forgotOtpRef}
                    label="Mã xác thực OTP (6 chữ số)"
                    placeholder="Ví dụ: 123456"
                    value={forgotCode}
                    onChange={(e) => {
                      setForgotCode(e.target.value);
                      clearError("forgotCode");
                    }}
                    error={errors.forgotCode}
                    leftIcon={<KeyRound className="w-4 h-4" />}
                    required
                  />

                  <Input
                    label="Mật khẩu mới"
                    placeholder={`Tối thiểu ${minPasswordLength} ký tự`}
                    isPassword
                    value={forgotNewPassword}
                    onChange={(e) => {
                      setForgotNewPassword(e.target.value);
                      clearError("forgotNewPassword");
                    }}
                    error={errors.forgotNewPassword}
                    leftIcon={<Lock className="w-4 h-4" />}
                    required
                  />

                  <Input
                    label="Xác nhận mật khẩu mới"
                    placeholder="Nhập lại mật khẩu mới"
                    isPassword
                    value={forgotConfirmPassword}
                    onChange={(e) => {
                      setForgotConfirmPassword(e.target.value);
                      clearError("forgotConfirmPassword");
                    }}
                    error={errors.forgotConfirmPassword}
                    leftIcon={<Lock className="w-4 h-4" />}
                    required
                  />

                  <div className="pt-1">
                    <Checkbox
                      id="forgot-revoke-others"
                      label={
                        <span className="text-xs text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
                          Đăng xuất khỏi tất cả các thiết bị khác (khuyên dùng để bảo mật)
                        </span>
                      }
                      checked={forgotRevokeOthers}
                      onChange={(e) => setForgotRevokeOthers(e.target.checked)}
                    />
                  </div>

                  <div className="pt-3 flex flex-col items-center gap-2.5">
                    <Button
                      type="submit"
                      loading={loading}
                      className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-md shadow-emerald-950/20 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      Lưu mật khẩu mới
                    </Button>
                    <button
                      type="button"
                      onClick={() => setForgotStep(1)}
                      className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                    >
                      ← Đổi địa chỉ email khác
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* ----------------------------------------------------- */}
            {/* SCREEN 3: KÍCH HOẠT TÀI KHOẢN (EMAIL VERIFICATION) */}
            {/* ----------------------------------------------------- */}
            <div
              ref={tab3Ref}
              inert={tabIndex !== 3}
              className={`w-full shrink-0 transition-opacity duration-300 px-1 py-1 ${tabIndex === 3 ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
            >
              {/* Header with decorative badge */}
              <div className="mb-6">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/80 border border-amber-200/60 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-3.5 shadow-xs">
                  <Mail className="w-5 h-5 stroke-[2.25]" />
                </div>
                <span className="text-[11px] font-semibold text-amber-500 block mb-0.5 uppercase tracking-wider">
                  Yêu cầu kích hoạt
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                  Xác thực email của bạn
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                  Chúng tôi đã gửi mã xác thực 6 số đến email của bạn. Vui lòng nhập mã để hoàn tất kích hoạt tài khoản.
                </p>
              </div>

              <form onSubmit={handleActivateSubmit} className="space-y-4">
                <Input
                  ref={activateEmailRef}
                  label="Địa chỉ Email"
                  value={actEmail}
                  onChange={(e) => {
                    setActEmail(e.target.value);
                    clearError("actEmail");
                  }}
                  error={errors.actEmail}
                  leftIcon={<Mail className="w-4 h-4" />}
                  required
                />

                <Input
                  ref={activateOtpRef}
                  label="Mã xác thực OTP (6 chữ số)"
                  placeholder="123456"
                  maxLength={6}
                  value={actCode}
                  onChange={(e) => {
                    setActCode(e.target.value);
                    clearError("actCode");
                  }}
                  error={errors.actCode}
                  leftIcon={<KeyRound className="w-4 h-4" />}
                  className="font-mono tracking-widest text-base text-center"
                  required
                />

                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-zinc-500">Chưa nhận được mã?</span>
                  <button
                    type="button"
                    onClick={handleResendCode}
                    className="font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Gửi lại mã</span>
                  </button>
                </div>

                <div className="pt-4 flex flex-col items-center gap-2.5">
                  <Button
                    type="submit"
                    loading={loading}
                    className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base shadow-md shadow-emerald-950/20 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Kích hoạt tài khoản
                  </Button>
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                  >
                    ← Quay lại đăng nhập
                  </button>
                </div>

                {/* Thẻ ghi chú kích hoạt */}
                <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 text-xs text-emerald-900 dark:text-emerald-300 space-y-1">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Xác thực một lần duy nhất</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-400">
                    Sau khi kích hoạt, bạn có thể đăng nhập bình thường và nhận đầy đủ thông báo đơn hàng cũng như ưu đãi tích điểm thành viên.
                  </p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL MỞ KHÓA TÀI KHOẢN KHI BỊ VÔ HIỆU HÓA */}
      <UnlockAccountModal
        isOpen={isUnlockModalOpen}
        email={unlockModalEmail}
        onClose={() => setIsUnlockModalOpen(false)}
        onSuccess={() => {
          setIsUnlockModalOpen(false);
          router.push("/?welcome=1");
        }}
      />
    </div>
  );
};

export default Auth;
