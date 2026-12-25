export const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const VND_FORMATTER = new Intl.NumberFormat("vi-VN");
export const PERCENT_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});
export const COMPACT_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// Ngày hôm nay theo lịch địa phương, dạng YYYY-MM-DD (không dùng toISOString vì
// đó là ngày UTC, có thể lệch sang hôm trước/hôm sau ở Việt Nam).
export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

// Tháng hiện tại theo lịch địa phương, dạng YYYY-MM.
export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

// "2026-12" -> "12/2026"
export function formatMonthLabel(month: string): string {
  return `${month.slice(5, 7)}/${month.slice(0, 4)}`;
}

export function formatVnd(amount: number): string {
  return `${VND_FORMATTER.format(amount)}đ`;
}

export function formatPercent(part: number, whole: number): string {
  const percent = whole > 0 ? (part / whole) * 100 : 0;
  return `${PERCENT_FORMATTER.format(percent)}%`;
}

// Trục Y gọn: 500000 -> "500k", 1500000 -> "1,5tr", 0 -> "0".
export function formatCompactVnd(value: number): string {
  if (value >= 1_000_000) {
    return `${COMPACT_FORMATTER.format(value / 1_000_000)}tr`;
  }
  if (value >= 1_000) {
    return `${COMPACT_FORMATTER.format(value / 1_000)}k`;
  }
  return String(value);
}

export function formatDateLabel(date: string): string {
  const parts = date.split("-");
  if (parts.length !== 3) return date;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
