/**
 * Utilities for Vietnamese accent-insensitive, tokenized, and fuzzy search
 * Tối ưu trải nghiệm tìm kiếm gần giống cho cả Admin và User mà không làm mất tìm kiếm cũ
 */

/**
 * Loại bỏ dấu tiếng Việt chuẩn hóa Unicode (NFD)
 */
export function removeVietnameseTones(str: string): string {
  if (!str) return "";
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

/**
 * Tính khoảng cách Levenshtein giữa 2 từ
 */
export function levenshteinDistance(a: string, b: string): number {
  const al = a.length;
  const bl = b.length;
  if (al === 0) return bl;
  if (bl === 0) return al;

  const matrix: number[][] = [];
  for (let i = 0; i <= al; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= bl; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1, // Xóa
        matrix[i][j - 1] + 1, // Thêm
        matrix[i - 1][j - 1] + cost // Thay thế
      );
    }
  }

  return matrix[al][bl];
}

/**
 * Kiểm tra xem `target` có khớp (chính xác HOẶC gần giống) với `query` hay không.
 *
 * Tiêu chí giữ nguyên tìm kiếm cũ:
 * 1. Khớp chính xác không phân biệt hoa thường (target.toLowerCase().includes(query.toLowerCase()))
 *
 * Bổ sung thêm các tiêu chí tìm kiếm gần giống:
 * 2. Khớp không dấu tiếng Việt (e.g. "ca chua" khớp "Cà chua", "phan bon" khớp "Phân bón")
 * 3. Khớp đa từ / không cần đúng thứ tự (Token matching: e.g. "cà chua bi" khớp "Hạt giống cà chua bi đỏ")
 * 4. Khớp mờ xấp xỉ lỗi chính tả nhẹ (Typo tolerance / Levenshtein distance <= 1 hoặc 2 ký tự)
 */
export function isFuzzyMatch(
  target: string | null | undefined,
  query: string | null | undefined
): boolean {
  if (!query || !query.trim()) return true;
  if (!target || !target.trim()) return false;

  const rawTarget = target.trim();
  const rawQuery = query.trim();

  // 1. TIÊU CHÍ CŨ: Khớp trực tiếp không phân biệt hoa thường
  const lowerTarget = rawTarget.toLowerCase();
  const lowerQuery = rawQuery.toLowerCase();
  if (lowerTarget.includes(lowerQuery)) {
    return true;
  }

  // 2. BỔ SUNG: Khớp không dấu tiếng Việt
  const unaccentTarget = removeVietnameseTones(rawTarget);
  const unaccentQuery = removeVietnameseTones(rawQuery);
  if (unaccentTarget.includes(unaccentQuery)) {
    return true;
  }

  // 3. BỔ SUNG: Khớp tập hợp các từ (Token match - không cần theo thứ tự)
  const queryTokens = unaccentQuery.split(/\s+/).filter(Boolean);
  if (queryTokens.length > 1) {
    const allTokensFound = queryTokens.every((token) => unaccentTarget.includes(token));
    if (allTokensFound) {
      return true;
    }
  }

  // 4. BỔ SUNG: Khớp xấp xỉ sai chính tả nhẹ (Typo tolerance)
  const targetWords = unaccentTarget.split(/\s+/).filter(Boolean);
  for (const qWord of queryTokens) {
    if (qWord.length <= 2) continue; // Không xét từ quá ngắn để tránh false-positive
    for (const tWord of targetWords) {
      if (tWord.includes(qWord) || qWord.includes(tWord)) {
        return true;
      }
      const maxDistance = qWord.length >= 6 ? 2 : 1;
      if (Math.abs(qWord.length - tWord.length) <= maxDistance) {
        if (levenshteinDistance(qWord, tWord) <= maxDistance) {
          return true;
        }
      }
    }
  }

  return false;
}

/**
 * Kiểm tra xem có ít nhất một trường trong danh sách khớp (chính xác hoặc gần giống) với query
 */
export function matchAnyField(
  fields: (string | null | undefined)[],
  query: string | null | undefined
): boolean {
  if (!query || !query.trim()) return true;
  return fields.some((f) => isFuzzyMatch(f, query));
}

