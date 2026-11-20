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

export interface CloudinaryRuntimeConfig {
  cloudName?: string;
  uploadPreset?: string;
  defaultFolder?: string;
}

const CLOUDINARY_STORAGE_KEY = "gardeners_cloudinary_config";
let runtimeConfig: CloudinaryRuntimeConfig = {};

function readStoredCloudinaryConfig(): CloudinaryRuntimeConfig {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CLOUDINARY_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CloudinaryRuntimeConfig) : {};
  } catch {
    return {};
  }
}

export function setCloudinaryRuntimeConfig(cfg: CloudinaryRuntimeConfig): void {
  const next: CloudinaryRuntimeConfig = {
    cloudName: cfg.cloudName?.trim() || undefined,
    uploadPreset: cfg.uploadPreset?.trim() || undefined,
    defaultFolder: cfg.defaultFolder?.trim() || undefined,
  };
  runtimeConfig = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CLOUDINARY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore storage errors */
    }
  }
}

export const CLOUDINARY_CONFIG = {
  get cloudName(): string {
    const stored = runtimeConfig.cloudName || readStoredCloudinaryConfig().cloudName;
    return (
      stored ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ||
      "your_cloud_name"
    );
  },
  get uploadPreset(): string {
    const stored = runtimeConfig.uploadPreset || readStoredCloudinaryConfig().uploadPreset;
    return (
      stored ||
      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ||
      "gardeners_preset"
    );
  },
  get defaultFolder(): string {
    const stored = runtimeConfig.defaultFolder || readStoredCloudinaryConfig().defaultFolder;
    return stored || "gardeners";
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
 * @param folder Thư mục lưu trữ trên Cloudinary (mặc định: <defaultFolder>/avatars)
 */
export async function uploadToCloudinary(
  fileOrBase64: File | string,
  folder?: string
): Promise<UploadResult> {
  const targetFolder = folder || `${CLOUDINARY_CONFIG.defaultFolder}/avatars`;
  const cloudName = CLOUDINARY_CONFIG.cloudName;
  const uploadPreset = CLOUDINARY_CONFIG.uploadPreset;

  // Kiểm tra nếu người dùng chưa điền thông số Cloudinary
  if (!CLOUDINARY_CONFIG.isConfigured()) {
    console.warn(
      "[Cloudinary] Chưa cấu hình Cloud Name hoặc Upload Preset trong Cài đặt hệ thống hoặc file .env."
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
    if (targetFolder) {
      formData.append("folder", targetFolder);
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
