import { describe, expect, it } from "vitest";
import { CATEGORIES } from "../../utils/db.ts";
import {
  CATEGORY_CHIP_COLORS,
  getCategoryChipColors,
} from "./categoryColors.ts";

describe("CATEGORY_CHIP_COLORS", () => {
  it("có đủ màu cho cả 11 nhóm chi tiêu", () => {
    expect(CATEGORIES).toHaveLength(11);
    expect(Object.keys(CATEGORY_CHIP_COLORS).sort()).toEqual(
      [...CATEGORIES].sort(),
    );
    for (const category of CATEGORIES) {
      const pair = CATEGORY_CHIP_COLORS[category];
      expect(pair.background).toMatch(/^#[0-9A-F]{6}$/);
      expect(pair.color).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it("trả đúng cặp màu mẫu cho vài nhóm tiêu biểu", () => {
    expect(getCategoryChipColors("Nhà ở & Tiện ích")).toEqual({
      background: "#FFF0E8",
      color: "#C93B00",
    });
    expect(getCategoryChipColors("Di chuyển")).toEqual({
      background: "#D1FAE5",
      color: "#047857",
    });
    expect(getCategoryChipColors("Thanh toán nợ / Trả sau")).toEqual({
      background: "#FFEDD5",
      color: "#9A3412",
    });
    expect(getCategoryChipColors("Tiết kiệm & Đầu tư")).toEqual({
      background: "#DCFCE7",
      color: "#15803D",
    });
  });

  it("trả undefined cho nhóm lạ, rỗng hoặc null", () => {
    expect(getCategoryChipColors("Nhóm không tồn tại")).toBeUndefined();
    expect(getCategoryChipColors("khác")).toBeUndefined();
    expect(getCategoryChipColors("")).toBeUndefined();
    expect(getCategoryChipColors(undefined)).toBeUndefined();
    expect(getCategoryChipColors(null)).toBeUndefined();
    expect(getCategoryChipColors("toString")).toBeUndefined();
  });
});
