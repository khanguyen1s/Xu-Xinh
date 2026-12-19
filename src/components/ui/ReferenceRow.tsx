import type { HTMLAttributes } from "react";
import {
  BookOpen,
  CirclePlay,
  ExternalLink,
  Newspaper,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";

export type ReferenceType = "book" | "article" | "video";

interface ReferenceConfig {
  defaultTitle: string;
  defaultMeta: string;
  icon: LucideIcon;
  iconClassName: string;
}

const REFERENCE_CONFIG: Record<ReferenceType, ReferenceConfig> = {
  book: {
    defaultTitle: "Quản lý tiền cho người mới bắt đầu",
    defaultMeta: "Sách • Cẩm nang tài chính cá nhân",
    icon: BookOpen,
    iconClassName: "bg-primary-soft text-on-primary-soft",
  },
  article: {
    defaultTitle: "Cách lập ngân sách tháng",
    defaultMeta: "Bài viết • Chuyên mục Tài chính sinh viên",
    icon: Newspaper,
    iconClassName: "bg-secondary-container text-on-secondary-container",
  },
  video: {
    defaultTitle: "Tiết kiệm từ số tiền nhỏ",
    defaultMeta: "Video • Kênh Giáo dục tài chính",
    icon: CirclePlay,
    iconClassName: "bg-surface-container-high text-on-surface",
  },
};

export interface ReferenceRowProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title"
> {
  /** Loại tài liệu tham khảo; mặc định `book`. */
  type?: ReferenceType;
  title?: string;
  /** Dòng mô tả loại • nguồn, ví dụ "Sách • Cẩm nang tài chính cá nhân". */
  meta?: string;
  href?: string;
  actionLabel?: string;
  icon?: LucideIcon;
  /** Lớp màu cho chip icon (chỉ dùng token). */
  iconClassName?: string;
  onOpen?: () => void;
}

/**
 * Hàng tài liệu tham khảo theo Stitch: book / article / video.
 * Các màu inline cũ được quy về token gần nhất (xem báo cáo).
 */
export function ReferenceRow({
  type = "book",
  title,
  meta,
  href = "#mo-tai-lieu",
  actionLabel = "Mở",
  icon,
  iconClassName,
  onOpen,
  className,
  ...rest
}: ReferenceRowProps) {
  const config = REFERENCE_CONFIG[type];
  const resolvedTitle = title ?? config.defaultTitle;
  const resolvedMeta = meta ?? config.defaultMeta;
  const Icon = icon ?? config.icon;

  return (
    <article
      {...rest}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm flex items-center justify-between rounded-xl border shadow-sm",
        className,
      )}
    >
      <div className="gap-gutter-sm flex min-w-0 items-center">
        <span
          className={cn(
            "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            iconClassName ?? config.iconClassName,
          )}
          aria-hidden="true"
        >
          <Icon className="size-5 shrink-0" />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="text-title-md text-on-surface font-medium">
            {resolvedTitle}
          </span>
          <span className="text-body-md text-on-surface-variant font-normal">
            {resolvedMeta}
          </span>
        </div>
      </div>
      <a
        href={href}
        onClick={onOpen}
        className="gap-gutter-xs border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-xs text-label-md text-on-surface hover:bg-surface-container-low focus-visible:ring-primary inline-flex min-h-[36px] shrink-0 items-center justify-center rounded-full border font-medium transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <span>{actionLabel}</span>
        <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
      </a>
    </article>
  );
}
