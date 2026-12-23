import type { Budget, Category } from "../utils/db.ts";

export type Method = NonNullable<Budget["method"]>;
export const methodNames = { "50-30-20": "50/30/20", jars: "6 chiếc lọ" };
type Bucket = {
  label: string;
  percent: number;
  weights: Partial<Record<Category, number>>;
};
const needs = {
  "Nhà ở & Tiện ích": 22,
  "Ăn uống & Nhu yếu phẩm": 16,
  "Di chuyển": 5,
  "Sức khỏe": 4,
};
const wants = {
  "Giải trí & Giao lưu": 5,
  "Mua sắm & Phát sinh": 4,
  "Gói đăng ký & Dịch vụ số": 1,
};
const savings = { "Tiết kiệm & Đầu tư": 1 };
const plans: Record<Method, Bucket[]> = {
  "50-30-20": [
    { label: "Thiết yếu", percent: 50, weights: { ...needs, "Học tập": 3 } },
    { label: "Mong muốn", percent: 30, weights: wants },
    { label: "Tiết kiệm và trả nợ", percent: 20, weights: savings },
  ],
  jars: [
    { label: "Thiết yếu", percent: 55, weights: needs },
    { label: "Tiết kiệm dài hạn", percent: 10, weights: savings },
    { label: "Giáo dục", percent: 10, weights: { "Học tập": 1 } },
    { label: "Hưởng thụ", percent: 10, weights: wants },
    { label: "Đầu tư", percent: 10, weights: savings },
    { label: "Cho đi", percent: 5, weights: { Khác: 1 } },
  ],
};

// Chia số đồng còn dư theo phần lẻ lớn nhất ở từng cấp.
function split(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const parts = weights.map((w) => BigInt(total) * BigInt(w));
  const amounts = parts.map((p) => Number(p / BigInt(sum)));
  const left = total - amounts.reduce((a, b) => a + b, 0);
  const order = parts
    .map((p, i) => ({ i, rem: Number(p % BigInt(sum)) }))
    .sort((a, b) => b.rem - a.rem);
  for (const { i } of order.slice(0, left)) amounts[i]++;
  return amounts;
}

export function allocateBudget(method: Method, total: number) {
  const plan = plans[method];
  const amounts = split(
    total,
    plan.map((b) => b.percent),
  );
  const limits: Budget["categoryLimits"] = {};
  const buckets = plan.map(({ label, percent, weights }, i) => {
    const keys = Object.keys(weights) as Category[];
    const shares = split(amounts[i], Object.values(weights));
    keys.forEach((key, j) => {
      limits[key] = (limits[key] ?? 0) + shares[j];
    });
    return { label, percent, amount: amounts[i] };
  });
  return { buckets, limits };
}
