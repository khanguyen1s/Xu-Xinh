const VND_FORMATTER = new Intl.NumberFormat("vi-VN");
const PERCENT_FORMATTER = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// Ngày hôm nay theo lịch địa phương, dạng YYYY-MM-DD (không dùng toISOString vì
// đó là ngày UTC, có thể lệch sang hôm trước/hôm sau ở Việt Nam).
export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function currentMonth(): string {
  return todayIso().slice(0, 7);
}

// "2026-12" -> "12/2026"
export function formatMonthLabel(month: string): string {
  return `${month.slice(5, 7)}/${month.slice(0, 4)}`;
}

// Ô nhập ngân sách theo mẫu chỉ hiển thị phần số, không kèm đơn vị.
export function formatAmount(amount: number): string {
  return VND_FORMATTER.format(amount);
}

export function formatVnd(amount: number): string {
  return `${formatAmount(amount)}đ`;
}

export function formatPercent(part: number, whole: number): string {
  const percent = whole > 0 ? (part / whole) * 100 : 0;
  return `${PERCENT_FORMATTER.format(percent)}%`;
}

export function formatDateLabel(date: string): string {
  const parts = date.split("-");
  if (parts.length !== 3) return date;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
