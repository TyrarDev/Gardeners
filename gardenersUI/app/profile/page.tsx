import { Metadata } from "next";
import ProfileContainer from "@/components/profile/ProfileContainer";

export const metadata: Metadata = {
  title: "Cài đặt tài khoản & Thông tin cá nhân | Gardeners",
  description: "Quản lý hồ sơ cá nhân, đơn hàng, bảo mật và thiết bị làm vườn thông minh.",
};

export default function ProfilePage() {
  return <ProfileContainer />;
}
