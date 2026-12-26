import type { ElementType, HTMLAttributes, ReactNode } from "react";
import {
  ArrowRight,
  CircleAlert,
  Coins,
  PiggyBank,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Button } from "./Button";
import { cn } from "./cn";

export type CardVariant =
  "featured-orange" | "elevated" | "outlined" | "action" | "interactive";

export type CardValueTone = "default" | "on-primary" | "error";

interface CardDefaults {
  title: string;
  subtitle?: string;
  description?: string;
  value?: string;
  valueSuffix?: string;
  badgeLabel?: string;
  actionLabel?: string;
}

const DEFAULTS: Record<CardVariant, CardDefaults> = {
  "featured-orange": {
    title: "Tổng chi tuần này",
    value: "640.000đ",
    description: "Thấp hơn 12% so với tuần trước.",
  },
  elevated: {
    title: "Ngân sách ăn uống",
    subtitle: "Tuần 2 • Tháng 12",
    value: "850.000đ",
    valueSuffix: "/ 1.000.000đ",
    description: "Còn lại 150.000đ cho 3 ngày cuối tuần.",
  },
  outlined: {
    title: "Chi tiêu giải trí",
    subtitle: "Tháng 12",
    value: "620.000đ",
    valueSuffix: "/ 500.000đ",
    description: "Đã vượt 120.000đ so với kế hoạch.",
  },
  action: {
    title: "Quy tắc 50/30/20 cho sinh viên",
    description:
      "Cách chia tiền trợ cấp và tiền làm thêm thành 3 nhóm rõ ràng mà vẫn thoải mái đi chơi cùng bạn bè.",
    badgeLabel: "+20 Xu",
    actionLabel: "Đọc bài học",
  },
  interactive: {
    title: "Quỹ dự phòng nhỏ",
    subtitle: "Bài học 3 phút",
    description:
      "Nhấn để mở chi tiết cách tích lũy quỹ khẩn cấp từ 10.000đ mỗi ngày.",
  },
};

const VALUE_TONE_CLASSES: Record<CardValueTone, string> = {
  default: "text-on-surface",
  "on-primary": "text-on-primary",
  error: "text-error",
};

const STATUS_BADGE_BASE =
  "inline-flex items-center gap-gutter-xs rounded-full px-gutter-sm py-gutter-xs text-label-md font-medium shrink-0";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Biến thể thẻ theo Stitch; mặc định `elevated`. */
  variant?: CardVariant;
  title?: ReactNode;
  subtitle?: ReactNode;
  description?: ReactNode;
  /** Giá trị lớn (số tiền) cho featured/elevated/outlined. */
  value?: ReactNode;
  /** Phần sau dấu "/" của hạn mức, ví dụ "/ 1.000.000đ". */
  valueSuffix?: ReactNode;
  valueTone?: CardValueTone;
  /**
   * Thay badge mặc định. Truyền `null` để bỏ badge; bỏ trống để dùng badge
   * mặc định (cảnh báo/lỗi cho elevated/outlined, "+20 Xu" cho action).
   */
  badge?: ReactNode;
  /** Icon góc phải (featured: mặc định `Coins`) hoặc chip tròn (interactive: `PiggyBank`). */
  icon?: LucideIcon;
  /** Nhãn nút hành động cho biến thể `action`. */
  actionLabel?: ReactNode;
  onAction?: () => void;
  /** Liên kết cho `interactive` (mặc định `#bai-hoc`) hoặc `action`. */
  href?: string;
}

/**
 * Thẻ Bento theo Stitch:
 * - featured-orange: gradient hồng → cam + họa tiết chấm bi (color-mix).
 * - elevated / outlined: thẻ trắng viền mảnh kèm badge cảnh báo/lỗi.
 * - action: thẻ bài học có nút "Đọc bài học".
 * - interactive: thẻ liên kết có chip icon và hover đổi nền.
 */
export function Card({
  variant = "elevated",
  title,
  subtitle,
  description,
  value,
  valueSuffix,
  valueTone,
  badge,
  icon,
  actionLabel,
  onAction,
  href,
  className,
  ...rest
}: CardProps) {
  const copy = DEFAULTS[variant];
  const resolvedTitle = title ?? copy.title;
  const resolvedSubtitle = subtitle ?? copy.subtitle;
  const resolvedDescription = description ?? copy.description;
  const resolvedValue = value ?? copy.value;
  const resolvedValueSuffix = valueSuffix ?? copy.valueSuffix;
  const resolvedActionLabel = actionLabel ?? copy.actionLabel ?? "Đọc bài học";

  if (variant === "featured-orange") {
    const Icon = icon ?? Coins;
    return (
      <article
        {...rest}
        className={cn(
          "gap-gutter-md bg-primary from-primary-start to-primary-end p-gutter-lg text-on-primary relative flex flex-col justify-between overflow-hidden rounded-2xl bg-linear-to-br shadow-elevation-2",
          className,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in srgb, currentColor 28%, transparent) 1.5px, transparent 1.5px)",
            backgroundSize: "14px 14px",
          }}
        />
        <header className="gap-gutter-sm relative z-10 flex items-center justify-between">
          <h3 className="text-title-lg text-on-primary font-medium">
            {resolvedTitle}
          </h3>
          <Icon
            className="text-on-primary size-5.5 shrink-0"
            aria-hidden="true"
          />
        </header>
        <div className="gap-gutter-xs relative z-10 flex flex-col">
          <p className="text-headline-lg text-on-primary font-light tabular-nums">
            {resolvedValue}
          </p>
          {resolvedDescription != null && (
            <p className="text-body-md text-on-primary font-normal">
              {resolvedDescription}
            </p>
          )}
        </div>
      </article>
    );
  }

  if (variant === "action") {
    const resolvedBadge =
      badge === undefined ? (
        <span className="gap-gutter-xs bg-primary-soft px-gutter-sm py-gutter-xs text-label-md text-on-primary-soft inline-flex items-center rounded-full font-medium">
          <Coins className="size-4 shrink-0" aria-hidden="true" />
          <span>{copy.badgeLabel ?? "+20 Xu"}</span>
        </span>
      ) : (
        badge
      );

    const primaryLinkClasses =
      "inline-flex min-h-11 items-center justify-center gap-gutter-sm rounded-full bg-primary from-primary-start to-primary-end bg-linear-to-r px-gutter-lg py-gutter-sm text-label-lg font-medium text-on-primary shadow-elevation-1 transition-opacity duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none";

    return (
      <article
        {...rest}
        className={cn(
          "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col justify-between rounded-xl border shadow-elevation-2",
          className,
        )}
      >
        <div className="gap-gutter-sm flex flex-col">
          <header className="gap-gutter-sm flex items-center justify-between">
            <h3 className="text-title-lg text-on-surface font-medium">
              {resolvedTitle}
            </h3>
            {resolvedBadge}
          </header>
          {resolvedDescription != null && (
            <p className="text-body-md text-on-surface-variant font-normal">
              {resolvedDescription}
            </p>
          )}
        </div>
        <footer className="gap-gutter-sm flex items-center justify-end">
          {href ? (
            <a href={href} onClick={onAction} className={primaryLinkClasses}>
              <span>{resolvedActionLabel}</span>
              <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
            </a>
          ) : (
            <Button variant="primary" onClick={onAction} showArrow>
              {resolvedActionLabel}
            </Button>
          )}
        </footer>
      </article>
    );
  }

  if (variant === "interactive") {
    const Icon = icon ?? PiggyBank;
    const Root = "a" as ElementType;
    return (
      <Root
        {...rest}
        href={href ?? "#bai-hoc"}
        className={cn(
          "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg hover:bg-surface-container-low focus-visible:ring-primary flex flex-col justify-between rounded-xl border shadow-elevation-2 transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-2 focus-visible:outline-none",
          className,
        )}
      >
        <header className="gap-gutter-md flex items-center">
          <div className="bg-primary-soft text-on-primary-soft flex size-11 shrink-0 items-center justify-center rounded-full">
            <Icon className="size-5.5 shrink-0" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-title-lg text-on-surface font-medium">
              {resolvedTitle}
            </h3>
            {resolvedSubtitle != null && (
              <p className="text-body-md text-on-surface-variant font-normal">
                {resolvedSubtitle}
              </p>
            )}
          </div>
        </header>
        {resolvedDescription != null && (
          <div>
            <p className="text-body-md text-on-surface-variant font-normal">
              {resolvedDescription}
            </p>
          </div>
        )}
      </Root>
    );
  }

  // elevated | outlined — cùng bề mặt thẻ trắng, khác badge/trạng thái mặc định.
  const isOutlined = variant === "outlined";
  const resolvedTone = valueTone ?? (isOutlined ? "error" : "default");

  const defaultBadge = isOutlined ? (
    <span
      className={cn(
        STATUS_BADGE_BASE,
        "bg-error-container text-on-error-container",
      )}
    >
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      <span>Vượt ngân sách</span>
    </span>
  ) : (
    <span
      className={cn(
        STATUS_BADGE_BASE,
        "bg-warning-container text-on-warning-container",
      )}
    >
      <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
      <span>Sắp vượt ngân sách</span>
    </span>
  );
  const resolvedBadge = badge === undefined ? defaultBadge : badge;

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col justify-between rounded-2xl border shadow-elevation-2",
        className,
      )}
    >
      <header className="gap-gutter-sm flex items-start justify-between">
        <div>
          <h3 className="text-title-lg text-on-surface font-medium">
            {resolvedTitle}
          </h3>
          {resolvedSubtitle != null && (
            <p className="text-body-md text-on-surface-variant font-normal">
              {resolvedSubtitle}
            </p>
          )}
        </div>
        {resolvedBadge}
      </header>
      <div className="gap-gutter-xs flex flex-col">
        <p
          className={cn(
            "text-headline-lg font-light tabular-nums",
            VALUE_TONE_CLASSES[resolvedTone],
          )}
        >
          {resolvedValue}
          {resolvedValueSuffix != null && (
            <>
              {" "}
              <span className="text-title-md text-on-surface-variant">
                {resolvedValueSuffix}
              </span>
            </>
          )}
        </p>
        {resolvedDescription != null && (
          <p className="text-body-md text-on-surface-variant font-normal">
            {resolvedDescription}
          </p>
        )}
      </div>
    </article>
  );
}
