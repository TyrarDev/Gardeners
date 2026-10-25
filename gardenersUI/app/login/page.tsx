import { Metadata } from "next";
import Auth from "@/modules/website/Auth";

export const metadata: Metadata = {
  title: "Đăng nhập & Đăng ký - Gardeners",
  description: "Trang đăng nhập, đăng ký tài khoản, kích hoạt email và khôi phục mật khẩu Gardeners.",
};

export default function LoginPage() {
  return <Auth />;
}
