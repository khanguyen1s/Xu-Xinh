import { ListChecks, NotebookPen, RefreshCw, Sparkles } from "lucide-react";
import type { Expense } from "../utils/db.ts";
import { cn } from "./ui/cn.ts";

const BADGE_BASE =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

// Badge dựng từ chính dữ liệu khoản chi: isFixed và source là hai trục độc lập
// (một khoản vừa cố định vừa do AI phân loại sẽ có cả hai badge).
export function ExpenseBadges({ expense }: { expense: Expense }) {
  return (
    <>
      {expense.isFixed && (
        <span
          className={cn(BADGE_BASE, "bg-primary-soft text-on-primary-soft")}
        >
          <RefreshCw className="size-[14px] shrink-0" aria-hidden="true" />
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
          <Sparkles className="size-[14px] shrink-0" aria-hidden="true" />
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
          <ListChecks className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Quy tắc</span>
        </span>
      )}
      {expense.source === "user" && (
        <span
          className={cn(BADGE_BASE, "bg-surface-container text-on-surface")}
        >
          <NotebookPen className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Bạn sửa</span>
        </span>
      )}
    </>
  );
}
