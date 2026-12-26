import {
  CircleCheck,
  CreditCard,
  GraduationCap,
  HeartPulse,
  House,
  ListChecks,
  Motorbike,
  NotebookPen,
  PartyPopper,
  PiggyBank,
  RefreshCw,
  Shapes,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./ui/index.ts";
import type { Category, Expense } from "../utils/db.ts";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  "Nhà ở & Tiện ích": House,
  "Ăn uống & Nhu yếu phẩm": Utensils,
  "Di chuyển": Motorbike,
  "Sức khỏe": HeartPulse,
  "Học tập": GraduationCap,
  "Giải trí & Giao lưu": PartyPopper,
  "Gói đăng ký & Dịch vụ số": Smartphone,
  "Mua sắm & Phát sinh": ShoppingBag,
  Khác: Shapes,
  "Thanh toán nợ / Trả sau": CreditCard,
  "Tiết kiệm & Đầu tư": PiggyBank,
};

const BADGE_BASE =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

// Badge dựng từ chính dữ liệu khoản chi: isFixed và source là hai trục độc lập
// (một khoản vừa cố định vừa do AI phân loại sẽ có cả hai badge). isJustSaved
// chỉ bật ở dòng vừa lưu xong để đánh dấu "Vừa lưu".
export function ExpenseBadges({
  expense,
  isJustSaved = false,
}: {
  expense: Expense;
  isJustSaved?: boolean;
}) {
  return (
    <>
      {isJustSaved && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-surface-container-low text-on-surface-variant",
          )}
        >
          <CircleCheck className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Vừa lưu</span>
        </span>
      )}
      {expense.isFixed && (
        <span
          className={cn(BADGE_BASE, "bg-primary-soft text-on-primary-soft")}
        >
          <RefreshCw className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Cố định</span>
        </span>
      )}
      {expense.source === "ai" && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-surface-container-low text-on-surface-variant",
          )}
        >
          <Sparkles className="size-3.5 shrink-0" aria-hidden="true" />
          <span>AI</span>
        </span>
      )}
      {expense.source === "rule" && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-warning-container text-on-warning-container",
          )}
        >
          <ListChecks className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Quy tắc</span>
        </span>
      )}
      {expense.source === "user" && (
        <span
          className={cn(BADGE_BASE, "bg-surface-container text-on-surface")}
        >
          <NotebookPen className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Bạn sửa</span>
        </span>
      )}
    </>
  );
}
