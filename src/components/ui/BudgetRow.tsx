import type { HTMLAttributes } from "react";
import {
  CircleAlert,
  CircleCheck,
  GraduationCap,
  Info,
  Motorbike,
  PartyPopper,
  TriangleAlert,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";
import { getCategoryChipColors } from "./categoryColors";

export type BudgetRowStatus = "safe" | "warning" | "exceeded" | "no-budget";

interface StatusConfig {
  label: string;
  badgeClassName: string;
  percentClassName: string;
  barClassName: string;
  badgeIcon: LucideIcon;
  defaultTitle: string;
  defaultSpentText: string;
  defaultLimitText?: string;
  defaultPercent?: number;
  defaultIcon: LucideIcon;
}

const STATUS_CONFIG: Record<BudgetRowStatus, StatusConfig> = {
  safe: {
    label: "An toàn",
    badgeClassName: "bg-success-container text-on-success-container",
    percentClassName: "text-on-surface",
    barClassName: "bg-success",
    badgeIcon: CircleCheck,
    defaultTitle: "Di chuyển",
    defaultSpentText: "120.000đ",
    defaultLimitText: "200.000đ",
    defaultPercent: 60,
    defaultIcon: Motorbike,
  },
  warning: {
    label: "Sắp vượt",
    badgeClassName: "bg-warning-container text-on-warning-container",
    percentClassName: "text-on-surface",
    barClassName: "bg-warning",
    badgeIcon: TriangleAlert,
    defaultTitle: "Ăn uống & Nhu yếu phẩm",
    defaultSpentText: "520.000đ",
    defaultLimitText: "600.000đ",
    defaultPercent: 87,
    defaultIcon: Utensils,
  },
  exceeded: {
    label: "Đã vượt",
    badgeClassName: "bg-error-container text-on-error-container",
    percentClassName: "text-error",
    barClassName: "bg-error",
    badgeIcon: CircleAlert,
    defaultTitle: "Giải trí & Giao lưu",
    defaultSpentText: "180.000đ",
    defaultLimitText: "150.000đ",
    defaultPercent: 120,
    defaultIcon: PartyPopper,
  },
  "no-budget": {
    label: "Chưa đặt ngân sách",
    badgeClassName: "bg-surface-container-low text-on-surface-variant",
    percentClassName: "text-on-surface-variant",
    barClassName: "bg-outline",
    badgeIcon: Info,
    defaultTitle: "Học tập",
    defaultSpentText: "0đ",
    defaultIcon: GraduationCap,
  },
};

export interface BudgetRowProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> {
  /** Trạng thái ngân sách theo `budgetService`; mặc định `safe`. */
  status?: BudgetRowStatus;
  title?: string;
  /** Chuỗi tiền đã chi, ví dụ "120.000đ". */
  spentText?: string;
  /** Chuỗi hạn mức, ví dụ "200.000đ"; `null` để chỉ hiện số đã chi. */
  limitText?: string | null;
  /** Phần trăm đã dùng (có thể > 100; thanh tiến độ tự kẹp ở 100%). */
  percent?: number;
  /** Nhãn trạng thái; mặc định "An toàn/Sắp vượt/Đã vượt/Chưa đặt ngân sách". */
  label?: string;
  /** Icon nhóm chi tiêu; mặc định theo trạng thái mẫu của sheet. */
  icon?: LucideIcon;
  /**
   * Lớp màu cho chip icon (chỉ dùng token); mặc định theo màu nhóm chi tiêu
   * nếu nhận diện được, còn lại `bg-secondary-container text-on-secondary-container`.
   */
  iconClassName?: string;
  /** Lớp màu cho thanh tiến độ; mặc định `bg-success`/`bg-warning`/`bg-error`/`bg-outline` theo trạng thái. */
  accentClassName?: string;
}

/**
 * Hàng ngân sách nhóm theo Stitch (safe / warning / exceeded + no-budget).
 * Cảnh báo luôn kèm icon và nhãn chữ, không chỉ dựa vào màu sắc.
 * Màu "an toàn" dùng token `success` (xanh lá) và có thể ghi đè bằng
 * `accentClassName`.
 */
export function BudgetRow({
  status = "safe",
  title,
  spentText,
  limitText,
  percent,
  label,
  icon,
  iconClassName,
  accentClassName,
  className,
  ...rest
}: BudgetRowProps) {
  const config = STATUS_CONFIG[status];
  const resolvedTitle = title ?? config.defaultTitle;
  const resolvedSpentText = spentText ?? config.defaultSpentText;
  const resolvedLimitText =
    limitText === undefined ? config.defaultLimitText : limitText;
  const resolvedPercent = percent ?? config.defaultPercent;
  const resolvedLabel = label ?? config.label;
  const Icon = icon ?? config.defaultIcon;
  const BadgeIcon = config.badgeIcon;
  // Ưu tiên: iconClassName tường minh > màu chip theo nhóm > mặc định cũ.
  const chipColors = iconClassName
    ? undefined
    : getCategoryChipColors(resolvedTitle);
  const resolvedIconClassName =
    iconClassName ??
    (chipColors
      ? undefined
      : "bg-secondary-container text-on-secondary-container");
  const iconChipStyle = chipColors
    ? { backgroundColor: chipColors.background, color: chipColors.color }
    : undefined;
  const resolvedAccentClassName = accentClassName ?? config.barClassName;

  const clampedPercent =
    resolvedPercent === undefined
      ? 0
      : Math.min(100, Math.max(0, resolvedPercent));

  const progressLabel =
    resolvedPercent === undefined
      ? `Tiến độ ngân sách ${resolvedTitle}`
      : `Tiến độ ngân sách ${resolvedTitle} ${resolvedPercent}%`;

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-sm border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col rounded-xl border shadow-elevation-1",
        className,
      )}
    >
      <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
        <div className="gap-gutter-sm flex min-w-0 items-center">
          <span
            className={cn(
              "inline-flex size-10 shrink-0 items-center justify-center rounded-full",
              resolvedIconClassName,
            )}
            style={iconChipStyle}
            aria-hidden="true"
          >
            <Icon className="size-5 shrink-0" />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-title-md text-on-surface font-medium">
              {resolvedTitle}
            </span>
            <span className="text-body-md text-on-surface-variant font-normal tabular-nums">
              {resolvedSpentText}
              {resolvedLimitText != null ? ` / ${resolvedLimitText}` : null}
            </span>
          </div>
        </div>
        <div className="gap-gutter-sm ml-auto flex items-center">
          {resolvedPercent !== undefined && (
            <span
              className={cn(
                "text-title-md font-medium tabular-nums",
                config.percentClassName,
              )}
            >
              {resolvedPercent}%
            </span>
          )}
          <span
            className={cn(
              "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex shrink-0 items-center rounded-full font-medium",
              config.badgeClassName,
            )}
          >
            <BadgeIcon className="size-[15px] shrink-0" aria-hidden="true" />
            <span>{resolvedLabel}</span>
          </span>
        </div>
      </div>
      <div
        className="bg-surface-container-low h-2.5 w-full overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={clampedPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={progressLabel}
      >
        <div
          className={cn("h-full rounded-full", resolvedAccentClassName)}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>
    </article>
  );
}
