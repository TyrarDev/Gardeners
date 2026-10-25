/**
 * Tiện ích mã hóa và giải mã ID sản phẩm sang Token URL thân thiện (ví dụ: prd_...)
 * Giúp che giấu database UUID nội bộ, tăng tính bảo mật và tính thẩm mỹ cho URL.
 */

export function encodeProductId(guid?: string): string {
  if (!guid) return "";
  const clean = guid.replace(/-/g, "").toLowerCase();
  if (clean.length !== 32) return guid;

  try {
    if (typeof Buffer !== "undefined") {
      return `prd_${Buffer.from(clean, "hex").toString("base64url")}`;
    }
    const bytes = new Uint8Array(
      clean.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
    );
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    const b64 = btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    return `prd_${b64}`;
  } catch {
    return guid;
  }
}

export function decodeProductId(token?: string): string {
  if (!token) return "";
  if (!token.startsWith("prd_")) return token;

  try {
    const raw = token.slice(4);
    let hex = "";

    if (typeof Buffer !== "undefined") {
      hex = Buffer.from(raw, "base64url").toString("hex");
    } else {
      let b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
      while (b64.length % 4) b64 += "=";
      const binary = atob(b64);
      for (let i = 0; i < binary.length; i++) {
        hex += binary.charCodeAt(i).toString(16).padStart(2, "0");
      }
    }

    if (hex.length === 32) {
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
  } catch {
    return token;
  }

  return token;
}
