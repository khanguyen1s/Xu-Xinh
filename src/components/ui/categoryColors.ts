import type { Category } from "../../utils/db.ts";

export interface CategoryChipColors {
  background: string;
  color: string;
}

/**
 * Bảng màu chip icon mặc định theo từng nhóm chi tiêu (trích từ thiết kế Stitch).
 * Đây chỉ là màu mặc định; sau này người dùng có thể ghi đè qua thẻ
 * Nhóm chi tiêu ở Cài đặt.
 */
export const CATEGORY_CHIP_COLORS: Record<Category, CategoryChipColors> = {
  "Nhà ở & Tiện ích": { background: "#FFF0E8", color: "#C93B00" },
  "Ăn uống & Nhu yếu phẩm": { background: "#E0F2FE", color: "#0369A1" },
  "Di chuyển": { background: "#D1FAE5", color: "#047857" },
  "Sức khỏe": { background: "#FEE2E2", color: "#DC2626" },
  "Học tập": { background: "#FCE7F3", color: "#BE185D" },
  "Giải trí & Giao lưu": { background: "#EDE9FE", color: "#6D28D9" },
  "Gói đăng ký & Dịch vụ số": { background: "#CCFBF1", color: "#0F766E" },
  "Mua sắm & Phát sinh": { background: "#FEF3C7", color: "#B45309" },
  "Khác": { background: "#F3F4F6", color: "#4B5563" },
  "Thanh toán nợ / Trả sau": { background: "#FFEDD5", color: "#9A3412" },
  "Tiết kiệm & Đầu tư": { background: "#DCFCE7", color: "#15803D" },
};

/**
 * Trả cặp màu chip theo tên nhóm chi tiêu, hoặc `undefined` nếu tên không
 * khớp nhóm nào để component rơi về màu mặc định cũ.
 */
export function getCategoryChipColors(
  category: string | undefined | null,
): CategoryChipColors | undefined {
  if (!category || !Object.hasOwn(CATEGORY_CHIP_COLORS, category)) {
    return undefined;
  }
  return CATEGORY_CHIP_COLORS[category as Category];
}
