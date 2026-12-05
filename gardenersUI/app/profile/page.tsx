import React, { Suspense } from "react";
import { Metadata } from "next";
import ProfileContainer from "@/components/profile/ProfileContainer";

export const metadata: Metadata = {
  title: "Cài đặt tài khoản & Thông tin cá nhân | Gardeners",
  description: "Quản lý hồ sơ cá nhân, đơn hàng, bảo mật và thiết bị làm vườn thông minh.",
};

async function ProfileContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const sp = await searchParams;
  return <ProfileContainer initialTab={sp?.tab} />;
}

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white dark:bg-zinc-950" />}>
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
