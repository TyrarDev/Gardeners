"use client";

import React, { useEffect, useState } from "react";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  alt?: string;
  imgClassName?: string;
  fallback?: React.ReactNode;
}

/**
 * Hiển thị ảnh đại diện (Google lh3.googleusercontent.com, Facebook, Zalo, Cloudinary)
 * với referrerPolicy="no-referrer" để không bị Google chặn 403/429, kèm fallback chữ cái đầu nếu link ảnh lỗi.
 */
export default function UserAvatar({
  src,
  name,
  alt,
  imgClassName = "w-full h-full object-cover",
  fallback,
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  const trimmed = src?.trim() || "";
  const canShowImg = Boolean(trimmed) && failedSrc !== trimmed;

  if (canShowImg) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={trimmed}
        alt={alt || name || "Avatar"}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(trimmed)}
        className={imgClassName}
      />
    );
  }

  if (fallback !== undefined) {
    return <>{fallback}</>;
  }

  const initial = name?.trim()?.charAt(0)?.toUpperCase() || "U";
  return <span>{initial}</span>;
}
