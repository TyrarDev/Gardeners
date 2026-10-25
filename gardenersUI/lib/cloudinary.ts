/**
 * Cloudinary Frontend Direct Upload Service
 * Cho phép người dùng upload ảnh đại diện hoặc hình ảnh từ FE trực tiếp lên Cloudinary mà không cần qua server BE trung gian.
 * Sau khi upload thành công, trả về secure_url để FE gửi về BE lưu vào Database.
 */

export interface CloudinaryUploadResponse {
  asset_id: string;
  public_id: string;
  version: number;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: string;
  bytes: number;
  type: string;
  url: string;
  secure_url: string;
  error?: {
    message: string;
  };
}

export interface UploadResult {
  success: boolean;
  url: string;
  publicId?: string;
  error?: string;
}

export const CLOUDINARY_CONFIG = {
  get cloudName(): string {
    return (
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
      "your_cloud_name"
    );
  },
  get uploadPreset(): string {
    return (
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ||
      "gardeners_preset"
    );
  },
  isConfigured(): boolean {
    const cn = this.cloudName;
    const preset = this.uploadPreset;
    return (
      Boolean(cn) &&
      Boolean(preset) &&
      cn !== "your_cloud_name" &&
      preset !== "gardeners_preset"
    );
  },
};

/**
 * Upload một File hoặc chuỗi DataURL/Base64 lên Cloudinary
 * @param fileOrBase64 File object từ input hoặc chuỗi data:image/... base64
 * @param folder Thư mục lưu trữ trên Cloudinary (mặc định: gardeners/avatars)
 */
export async function uploadToCloudinary(
  fileOrBase64: File | string,
  folder: string = "gardeners/avatars"
): Promise<UploadResult> {
  const cloudName = CLOUDINARY_CONFIG.cloudName;
  const uploadPreset = CLOUDINARY_CONFIG.uploadPreset;

  // Kiểm tra nếu người dùng chưa điền thông số Cloudinary
  if (!CLOUDINARY_CONFIG.isConfigured()) {
    console.warn(
      "[Cloudinary] Chưa cấu hình NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME hoặc NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET trong file .env. Vui lòng cấu hình để upload ảnh thật lên cloud."
    );

    // Nếu là base64 hoặc URL hợp lệ, trả về tạm để người dùng vẫn xem và test được giao diện
    const fallbackUrl =
      typeof fileOrBase64 === "string"
        ? fileOrBase64
        : URL.createObjectURL(fileOrBase64);

    return {
      success: true,
      url: fallbackUrl,
      error: "Cloudinary credentials not configured yet (using local preview).",
    };
  }

  try {
    const formData = new FormData();
    formData.append("file", fileOrBase64);
    formData.append("upload_preset", uploadPreset);
    if (folder) {
      formData.append("folder", folder);
    }

    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    const data: CloudinaryUploadResponse = await response.json();

    if (!response.ok || data.error) {
      const errorMessage =
        data.error?.message || `Lỗi tải ảnh lên Cloudinary (${response.status})`;
      console.error("[Cloudinary Error]", errorMessage);
      return {
        success: false,
        url: "",
        error: errorMessage,
      };
    }

    return {
      success: true,
      url: data.secure_url || data.url,
      publicId: data.public_id,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Không thể kết nối đến máy chủ Cloudinary";
    console.error("[Cloudinary Upload Exception]", err);
    return {
      success: false,
      url: "",
      error: message,
    };
  }
}
