import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import {
  CircleAlert,
  CircleCheck,
  Info,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "./cn";

export type ToastKind = "success" | "error" | "info";

export interface ToastProps {
  /** Loại thông báo; mặc định `info`. */
  kind?: ToastKind;
  /** Nội dung thông báo. Rỗng/null thì không render. */
  message: ReactNode;
  /** Gọi khi hết giờ hoặc bấm nút đóng. Không truyền thì không tự tắt. */
  onClose?: () => void;
  /** Thời gian tự tắt (ms), mặc định 3000. `<= 0` để tắt tự tắt. */
  autoDismissMs?: number;
  className?: string;
}

interface ToastKindConfig {
  icon: LucideIcon;
  iconClasses: string;
  role: "status" | "alert";
}

const TOAST_KIND_CONFIG: Record<ToastKind, ToastKindConfig> = {
  success: {
    icon: CircleCheck,
    iconClasses: "bg-success-container text-on-success-container",
    role: "status",
  },
  error: {
    icon: CircleAlert,
    iconClasses: "bg-error-container text-on-error-container",
    role: "alert",
  },
  info: {
    icon: Info,
    iconClasses: "bg-primary-soft text-on-primary-soft",
    role: "status",
  },
};

/**
 * Thông báo nổi cố định góc trên-phải theo Stitch.
 * Tự tắt sau `autoDismissMs` (mặc định 3000ms), tạm dừng khi hover/focus
 * và chạy tiếp phần thời gian còn lại khi rời chuột/blur.
 */
export function Toast({
  kind = "info",
  message,
  onClose,
  autoDismissMs = 3000,
  className,
}: ToastProps) {
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(autoDismissMs);
  const startedAtRef = useRef(0);

  const hasMessage = message != null && message !== "";
  const canAutoDismiss = hasMessage && onClose != null && autoDismissMs > 0;

  // Đặt lại bộ đếm khi thời lượng thay đổi.
  useEffect(() => {
    remainingRef.current = autoDismissMs;
  }, [autoDismissMs]);

  useEffect(() => {
    if (!canAutoDismiss || paused) return;

    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onClose?.();
    }, remainingRef.current);

    return () => {
      window.clearTimeout(timer);
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (Date.now() - startedAtRef.current),
      );
    };
  }, [canAutoDismiss, onClose, paused]);

  if (!hasMessage) return null;

  const { icon: Icon, iconClasses, role } = TOAST_KIND_CONFIG[kind];

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget;
    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setPaused(false);
    }
  };

  return (
    <div
      role={role}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={handleBlur}
      className={cn(
        "border-outline-variant bg-surface-container-lowest text-on-surface p-gutter-md gap-gutter-sm shadow-elevation-3 animate-toast-in pointer-events-auto fixed top-gutter-lg right-gutter-lg z-50 flex max-w-sm items-start rounded-2xl border",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          iconClasses,
        )}
      >
        <Icon className="size-5 shrink-0" aria-hidden="true" />
      </span>
      <div className="text-body-md min-w-0 flex-1 py-1.5 font-normal wrap-break-word">
        {message}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="text-on-surface-variant hover:bg-surface-container-low focus-visible:ring-primary -my-2 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <X className="size-4.5 shrink-0" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export interface SkeletonProps {
  className?: string;
}

/** Khối xương giả lập nội dung đang tải; chỉ pulse khi không giảm chuyển động. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "bg-surface-container motion-safe:animate-pulse rounded-lg",
        className,
      )}
    />
  );
}

/** Thẻ bento giả lập trạng thái tải: tiêu đề, số lớn và các dòng mô tả. */
export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2",
        className,
      )}
    >
      <div className="gap-gutter-sm flex items-center justify-between">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <div className="gap-gutter-xs flex flex-col">
        <Skeleton className="h-9 w-3/5" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    </div>
  );
}

const CHART_BAR_HEIGHTS = [
  "h-12",
  "h-20",
  "h-16",
  "h-24",
  "h-14",
  "h-28",
  "h-20",
];

/**
 * Khung tải trang trí cho trang Tổng quan: thẻ nổi bật, thẻ biểu đồ cao hơn
 * và vài hàng danh sách. Đã bọc `aria-hidden="true"` vì là nội dung giả lập.
 */
export function SkeletonOverview({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("gap-gutter-md flex flex-col", className)}
    >
      <div className="gap-gutter-md grid grid-cols-1 md:grid-cols-2">
        <div className="gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex min-h-42 flex-col justify-between rounded-2xl border shadow-elevation-2">
          <div className="gap-gutter-sm flex items-center justify-between">
            <Skeleton className="h-5 w-40 max-w-full" />
            <Skeleton className="size-6 shrink-0 rounded-full" />
          </div>
          <div className="gap-gutter-xs flex flex-col">
            <Skeleton className="h-10 w-48 max-w-full" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
        </div>

        <div className="gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex min-h-60 flex-col rounded-2xl border shadow-elevation-2">
          <div className="gap-gutter-sm flex items-center justify-between">
            <Skeleton className="h-5 w-36 max-w-full" />
            <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
          </div>
          <div className="mt-gutter-sm gap-gutter-sm flex flex-1 items-end">
            {CHART_BAR_HEIGHTS.map((height, index) => (
              <Skeleton key={index} className={cn("flex-1", height)} />
            ))}
          </div>
        </div>
      </div>

      <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
        <Skeleton className="h-5 w-44 max-w-full" />
        <div className="gap-gutter-md flex flex-col">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="gap-gutter-sm flex items-center">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="gap-gutter-xs flex min-w-0 flex-1 flex-col">
                <Skeleton className="h-4 w-2/5" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-4 w-20 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export interface ChartTooltipEntry {
  name?: string;
  value?: number | string;
  payload?: { percent?: number; [key: string]: unknown };
}

export interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly ChartTooltipEntry[];
  label?: string;
  formatValue?: (value: number | string) => string;
}

const NUMBER_FORMAT = new Intl.NumberFormat("vi-VN");
const PERCENT_FORMAT = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

function formatEntryValue(
  value: number | string,
  formatValue?: (value: number | string) => string,
): string {
  if (formatValue) return formatValue(value);
  return typeof value === "number" ? NUMBER_FORMAT.format(value) : value;
}

function formatPercent(percent: number): string {
  return `${PERCENT_FORMAT.format(percent)}%`;
}

/**
 * Tooltip tối cho biểu đồ Recharts: mỗi entry một dòng gồm tên (hoặc label),
 * giá trị đã định dạng và phần trăm nếu `payload.percent` có.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  formatValue,
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div
      role="tooltip"
      className="bg-on-surface text-surface-container-lowest gap-gutter-xs px-gutter-md py-gutter-sm flex min-w-35 flex-col rounded-xl shadow-md"
    >
      {payload.map((entry, index) => {
        const name = entry.name ?? label;
        const value = entry.value;
        const percent = entry.payload?.percent;
        const hasPercent =
          typeof percent === "number" && Number.isFinite(percent);

        return (
          <div
            key={`${name ?? "entry"}-${index}`}
            className="gap-gutter-md text-label-lg flex items-center justify-between"
          >
            {name != null && (
              <span className="min-w-0 truncate opacity-80">{name}</span>
            )}
            <span className="shrink-0 font-medium tabular-nums">
              {value != null ? formatEntryValue(value, formatValue) : "—"}
              {hasPercent && (
                <span className="ml-gutter-xs opacity-80">
                  {formatPercent(percent)}
                </span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
