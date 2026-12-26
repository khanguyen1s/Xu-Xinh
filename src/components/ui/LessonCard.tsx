import type { HTMLAttributes } from "react";
import {
  ArrowRight,
  ChartPie,
  Circle,
  CircleCheck,
  Headphones,
  Hourglass,
  PiggyBank,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";

export type LessonStatus = "not-started" | "in-progress" | "completed";

interface LessonConfig {
  defaultTitle: string;
  defaultCategory: string;
  defaultDuration: string;
  defaultActionLabel: string;
  statusLabel: string;
  statusIcon: LucideIcon;
  defaultIcon: LucideIcon;
  iconClassName: string;
  badgeClassName: string;
}

const STATUS_CONFIG: Record<LessonStatus, LessonConfig> = {
  "not-started": {
    defaultTitle: "Quỹ khẩn cấp là gì?",
    defaultCategory: "Tiết kiệm",
    defaultDuration: "6 phút nghe",
    defaultActionLabel: "Học ngay",
    statusLabel: "Chưa học",
    statusIcon: Circle,
    defaultIcon: PiggyBank,
    iconClassName: "bg-secondary-container text-on-secondary-container",
    badgeClassName: "bg-surface-container-low text-on-surface-variant",
  },
  "in-progress": {
    defaultTitle: "Quy tắc 50/30/20",
    defaultCategory: "Quản lý chi tiêu",
    defaultDuration: "5 phút nghe",
    defaultActionLabel: "Học tiếp",
    statusLabel: "Đang học",
    statusIcon: Hourglass,
    defaultIcon: ChartPie,
    iconClassName: "bg-primary-soft text-on-primary-soft",
    badgeClassName: "bg-warning-container text-on-warning-container",
  },
  completed: {
    defaultTitle: "Lập ngân sách đầu tiên cho sinh viên",
    defaultCategory: "Quản lý chi tiêu",
    defaultDuration: "4 phút nghe",
    defaultActionLabel: "Học ngay",
    statusLabel: "Đã học",
    statusIcon: CircleCheck,
    defaultIcon: Wallet,
    iconClassName: "bg-secondary-container text-on-secondary-container",
    badgeClassName: "bg-success-container text-on-success-container",
  },
};

export interface LessonCardProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> {
  status?: LessonStatus;
  title?: string;
  category?: string;
  duration?: string;
  icon?: LucideIcon;
  /** Lớp màu cho chip icon (chỉ dùng token). */
  iconClassName?: string;
  statusLabel?: string;
  actionLabel?: string;
  /**
   * Liên kết mở bài học. Không truyền `href` thì nút hành động là `<button>`
   * gọi `onAction` (không nhảy hash như `<a href="#chi-tiet">` cũ).
   */
  href?: string;
  onAction?: () => void;
}

/**
 * Thẻ bài học theo Stitch với 3 trạng thái: not-started, in-progress, completed.
 * Nút hành động là gradient cho bài chưa học/đang học và viền mảnh cho bài đã học.
 */
export function LessonCard({
  status = "not-started",
  title,
  category,
  duration,
  icon,
  iconClassName,
  statusLabel,
  actionLabel,
  href,
  onAction,
  className,
  ...rest
}: LessonCardProps) {
  const config = STATUS_CONFIG[status];
  const resolvedTitle = title ?? config.defaultTitle;
  const resolvedCategory = category ?? config.defaultCategory;
  const resolvedDuration = duration ?? config.defaultDuration;
  const resolvedActionLabel = actionLabel ?? config.defaultActionLabel;
  const resolvedStatusLabel = statusLabel ?? config.statusLabel;
  const Icon = icon ?? config.defaultIcon;
  const StatusIcon = config.statusIcon;
  const isCompleted = status === "completed";
  const actionClassName = cn(
    "gap-gutter-xs px-gutter-md py-gutter-sm text-label-lg focus-visible:ring-primary inline-flex min-h-11 w-full items-center justify-center rounded-full font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
    isCompleted
      ? "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low border transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing)"
      : "bg-primary from-primary-start to-primary-end text-on-primary bg-linear-to-r shadow-elevation-1 transition-opacity duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) hover:opacity-95",
  );

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg shadow-elevation-2 flex h-full flex-col justify-between rounded-2xl border",
        className,
      )}
    >
      <div className="gap-gutter-sm flex flex-col">
        <div className="gap-gutter-sm flex items-center justify-between">
          <span
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-xl",
              iconClassName ?? config.iconClassName,
            )}
            aria-hidden="true"
          >
            <Icon className="size-5.5 shrink-0" />
          </span>
          <span
            className={cn(
              "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex shrink-0 items-center rounded-full font-medium",
              config.badgeClassName,
            )}
          >
            <StatusIcon className="size-[15px] shrink-0" aria-hidden="true" />
            <span>{resolvedStatusLabel}</span>
          </span>
        </div>
        <div className="gap-gutter-sm flex flex-wrap items-center">
          <span className="bg-surface-container-low px-gutter-sm py-gutter-xs text-label-md text-on-surface-variant inline-flex items-center rounded-full font-medium">
            <span>{resolvedCategory}</span>
          </span>
          <span className="gap-gutter-xs text-body-md text-on-surface-variant inline-flex items-center font-normal tabular-nums">
            <Headphones className="size-4 shrink-0" aria-hidden="true" />
            <span>{resolvedDuration}</span>
          </span>
        </div>
        <h3 className="text-title-lg text-on-surface font-medium text-balance">
          {resolvedTitle}
        </h3>
      </div>
      <div className="pt-gutter-xs">
        {href ? (
          <a href={href} onClick={onAction} className={actionClassName}>
            <span>{resolvedActionLabel}</span>
            <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <button type="button" onClick={onAction} className={actionClassName}>
            <span>{resolvedActionLabel}</span>
            <ArrowRight className="size-4.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
