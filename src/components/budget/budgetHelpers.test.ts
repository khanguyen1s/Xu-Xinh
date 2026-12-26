import { describe, expect, it } from "vitest";
import {
  buildMonthOptions,
  groupOverTotalMessage,
  sumCategoryLimits,
} from "./budgetHelpers.ts";

describe("buildMonthOptions", () => {
  it("hợp nhất tháng ngân sách, tháng chi tiêu, tháng hiện tại và tháng đang chọn, mới nhất trước", () => {
    const result = buildMonthOptions(
      ["2026-11", "2026-09"],
      ["2026-12", "2026-10", "2026-12"],
      "2026-12",
      "2026-08",
    );

    expect(result).toEqual([
      "2026-12",
      "2026-11",
      "2026-10",
      "2026-09",
      "2026-08",
    ]);
  });

  it("bỏ qua giá trị không đúng dạng YYYY-MM", () => {
    const result = buildMonthOptions(
      ["2026-13", "2026-01"],
      ["12/2026", "2026-02"],
      "2026-12",
      "invalid",
    );

    expect(result).toEqual(["2026-12", "2026-02", "2026-01"]);
  });
});

describe("sumCategoryLimits", () => {
  it("cộng các hạn mức hiện có và bỏ qua nhóm chưa đặt", () => {
    expect(
      sumCategoryLimits({
        "Nhà ở & Tiện ích": 1_500_000,
        "Ăn uống & Nhu yếu phẩm": 800_000,
        "Di chuyển": undefined,
      }),
    ).toBe(2_300_000);
  });

  it("trả 0 khi chưa có hạn mức nhóm nào", () => {
    expect(sumCategoryLimits({})).toBe(0);
  });
});

describe("groupOverTotalMessage", () => {
  it("chèn tổng nhóm đã định dạng tiền Việt", () => {
    expect(groupOverTotalMessage(3_500_000)).toBe(
      "Tổng ngân sách các nhóm (3.500.000đ) đang lớn hơn tổng ngân sách tháng. Vui lòng điều chỉnh lại hạn mức từng nhóm.",
    );
  });
});
