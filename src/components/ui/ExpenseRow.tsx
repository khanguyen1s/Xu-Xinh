import type { HTMLAttributes, ReactNode } from "react";
import {
  GraduationCap,
  House,
  ListChecks,
  NotebookPen,
  Pencil,
  RefreshCw,
  Sparkles,
  Trash2,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";
import { getCategoryChipColors } from "./categoryColors";

export type ExpenseSource = "fixed" | "rule" | "edited";

const SOURCE_DEFAULTS: Record<
  ExpenseSource,
  { category: string; icon: LucideIcon }
> = {
  fixed: { category: "Nhà ở & Tiện ích", icon: House },
  rule: { category: "Ăn uống & Nhu yếu phẩm", icon: Utensils },
  edited: { category: "Học tập", icon: GraduationCap },
};

const BADGE_BASE =
  "inline-flex items-center gap-gutter-xs rounded-full px-gutter-sm py-gutter-xs text-label-md font-medium";

export interface ExpenseRowProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> {
  description?: string;
  category?: string;
  date?: string;
  amount?: string;
  /** Nguồn phân loại hiển thị badge mặc định; mặc định `fixed`. */
  source?: ExpenseSource;
  /** Badge "AI" đi kèm nguồn `fixed`; mặc định bật cho `fixed`. */
  aiSuggested?: boolean;
  /** Thay toàn bộ cụm badge nguồn bằng node tùy biến. */
  badges?: ReactNode;
  icon?: LucideIcon;
  /**
   * Lớp màu cho chip icon (chỉ dùng token); mặc định theo màu nhóm chi tiêu
   * nếu nhận diện được, còn lại `bg-primary-soft text-on-primary-soft`.
   */
  iconClassName?: string;
  showActions?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}

/**
 * Hàng khoản chi theo Stitch: chip icon nhóm, mô tả, badge nguồn phân loại,
 * danh mục • ngày, số tiền và hai nút Sửa/Xoá.
 */
export function ExpenseRow({
  description = "Mô tả khoản chi",
  category,
  date = "dd/mm/yyyy",
  amount = "0đ",
  source = "fixed",
  aiSuggested,
  badges,
  icon,
  iconClassName,
  showActions = true,
  onEdit,
  onDelete,
  className,
  ...rest
}: ExpenseRowProps) {
  const defaults = SOURCE_DEFAULTS[source];
  const resolvedCategory = category ?? defaults.category;
  const Icon = icon ?? defaults.icon;
  // Ưu tiên: iconClassName tường minh > màu chip theo nhóm > mặc định cũ.
  const chipColors = iconClassName
    ? undefined
    : getCategoryChipColors(resolvedCategory);
  const resolvedIconClassName =
    iconClassName ??
    (chipColors ? undefined : "bg-primary-soft text-on-primary-soft");
  const iconChipStyle = chipColors
    ? { backgroundColor: chipColors.background, color: chipColors.color }
    : undefined;
  const showAi = aiSuggested ?? source === "fixed";

  const defaultBadges = (
    <>
      {source === "fixed" && (
        <span
          className={cn(BADGE_BASE, "bg-primary-soft text-on-primary-soft")}
        >
          <RefreshCw className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Cố định</span>
        </span>
      )}
      {source === "fixed" && showAi && (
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
      {source === "rule" && (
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
      {source === "edited" && (
        <span
          className={cn(BADGE_BASE, "bg-surface-container text-on-surface")}
        >
          <NotebookPen className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Bạn sửa</span>
        </span>
      )}
    </>
  );

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-wrap items-center justify-between rounded-xl border shadow-sm",
        className,
      )}
    >
      <div className="gap-gutter-md flex min-w-0 items-center">
        <span
          className={cn(
            "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            resolvedIconClassName,
          )}
          style={iconChipStyle}
          aria-hidden="true"
        >
          <Icon className="size-5 shrink-0" />
        </span>
        <div className="gap-gutter-xs flex min-w-0 flex-col">
          <div className="gap-gutter-xs flex flex-wrap items-center">
            <span className="text-title-md text-on-surface font-medium">
              {description}
            </span>
            {badges !== undefined ? badges : defaultBadges}
          </div>
          <div className="gap-gutter-sm flex flex-wrap items-center">
            <span className="text-body-md text-on-surface-variant font-normal">
              {resolvedCategory}
            </span>
            <span className="text-on-surface-variant" aria-hidden="true">
              •
            </span>
            <span className="text-body-md text-on-surface-variant font-normal tabular-nums">
              {date}
            </span>
          </div>
        </div>
      </div>
      <div className="gap-gutter-md ml-auto flex items-center">
        <span className="text-title-lg text-on-surface font-medium tabular-nums">
          {amount}
        </span>
        {showActions && (
          <div className="gap-gutter-xs flex items-center">
            <button
              type="button"
              aria-label="Sửa khoản chi"
              onClick={onEdit}
              className="bg-surface-container-low text-on-surface-variant hover:bg-surface-container focus-visible:ring-primary inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus-visible:ring-2 focus-visible:outline-none"
            >
              <Pencil className="size-[18px] shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Xoá khoản chi"
              onClick={onDelete}
              className="bg-error-container text-on-error-container focus-visible:ring-error inline-flex h-10 w-10 items-center justify-center rounded-full transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:opacity-90 focus-visible:ring-2 focus-visible:outline-none"
            >
              <Trash2 className="size-[18px] shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
