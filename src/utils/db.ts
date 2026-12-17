import { Dexie, type EntityTable } from "dexie";

// Phân loại 2 cấp (Plan.md §5):
// - Cấp 2 (Category): AI/rule/user phân vào đây, lưu trong expense.category
// - Cấp 1 (CategoryGroup): web suy ra từ cấp 2, không lưu xuống DB
export const CATEGORIES = [
  "Nhà ở & Tiện ích",
  "Ăn uống & Nhu yếu phẩm",
  "Di chuyển",
  "Sức khỏe",
  "Học tập",
  "Giải trí & Giao lưu",
  "Gói đăng ký & Dịch vụ số",
  "Mua sắm & Phát sinh",
  "Khác",
  "Thanh toán nợ / Trả sau",
  "Tiết kiệm & Đầu tư",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type CategoryGroup =
  "Thiết yếu" | "Học tập" | "Linh hoạt" | "Nợ & Tích lũy";

export const CATEGORY_GROUPS: Record<Category, CategoryGroup> = {
  "Nhà ở & Tiện ích": "Thiết yếu",
  "Ăn uống & Nhu yếu phẩm": "Thiết yếu",
  "Di chuyển": "Thiết yếu",
  "Sức khỏe": "Thiết yếu",
  "Học tập": "Học tập",
  "Giải trí & Giao lưu": "Linh hoạt",
  "Gói đăng ký & Dịch vụ số": "Linh hoạt",
  "Mua sắm & Phát sinh": "Linh hoạt",
  Khác: "Linh hoạt",
  "Thanh toán nợ / Trả sau": "Nợ & Tích lũy",
  "Tiết kiệm & Đầu tư": "Nợ & Tích lũy",
};

// Cấp 1 của một khoản chi, suy ra từ cấp 2
export function getCategoryGroup(category: Category): CategoryGroup {
  return CATEGORY_GROUPS[category];
}

// Ai đã phân loại khoản chi
export type ExpenseSource = "ai" | "rule" | "user";

export interface Expense {
  id: number; // khóa chính, tự tăng
  description: string; // ví dụ "bún bò"
  amount: number; // đơn vị đồng, số nguyên
  date: string; // YYYY-MM-DD
  category: Category; // cấp 2
  source: ExpenseSource;
  isFixed: boolean; // khoản cố định, dùng cho dự báo
}

export interface Budget {
  month: string; // khóa chính, YYYY-MM
  total: number; // tổng ngân sách tháng
  categoryLimits: Partial<Record<Category, number>>; // hạn mức từng nhóm cấp 2
}

export interface Correction {
  key: string; // khóa chính, description đã đưa về chữ thường
  category: Category; // nhóm cấp 2 người dùng chọn
}

export type SpendingType = "saving" | "balanced" | "relaxed";

export interface Profile {
  id: "me"; // luôn là "me"
  answers: Record<string, number | string | boolean>; // id câu hỏi -> câu trả lời
  type: SpendingType;
  updatedAt: string; // ngày làm khảo sát (ISO)
}

const db = new Dexie("XuXinhDatabase") as Dexie & {
  expenses: EntityTable<Expense, "id">;
  budgets: EntityTable<Budget, "month">;
  corrections: EntityTable<Correction, "key">;
  profile: EntityTable<Profile, "id">;
};

// Schema declaration:
db.version(1).stores({
  // isFixed (boolean) không index được trong IndexedDB -> lọc bằng .filter()
  expenses: "++id, date, category, source, description",
  budgets: "month",
  corrections: "key",
  profile: "id",
});

export { db };
