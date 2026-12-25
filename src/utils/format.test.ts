import { afterEach, describe, expect, it, vi } from "vitest";
import {
  currentMonth,
  formatAmount,
  formatDateLabel,
  formatMonthLabel,
  formatPercent,
  formatVnd,
  todayIso,
} from "./format.ts";

describe("Hiển thị khoản chi", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("dùng ngày địa phương ngay sau giao thừa", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 1, 0, 5));
    expect(todayIso()).toBe("2027-01-01");
    expect(currentMonth()).toBe("2027-01");
    expect(formatMonthLabel("2027-01")).toBe("01/2027");
    expect(formatDateLabel("2024-02-29")).toBe("29/02/2024");
    expect(formatDateLabel("—")).toBe("—");
  });

  it("giữ định dạng đồng và phần trăm kiểu Việt Nam", () => {
    expect(formatAmount(1_234_567)).toBe("1.234.567");
    expect(formatVnd(1_234_567)).toBe("1.234.567đ");
    expect(formatVnd(0)).toBe("0đ");
    expect(formatPercent(1, 3)).toBe("33,3%");
    expect(formatPercent(1, 0)).toBe("0%");
  });
});
