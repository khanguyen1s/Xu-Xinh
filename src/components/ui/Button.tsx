import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight, Plus, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

export type ButtonVariant =
  | "primary"
  | "primary-disabled"
  | "secondary"
  | "soft"
  | "tertiary"
  | "destructive"
  | "with-icon";

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-gutter-sm rounded-full text-label-lg font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "min-h-[44px] bg-primary from-primary-start to-primary-end bg-linear-to-r px-gutter-lg py-gutter-sm text-on-primary shadow-sm transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:opacity-90 focus-visible:ring-primary",
  "primary-disabled":
    "min-h-[44px] cursor-not-allowed bg-surface-container px-gutter-lg py-gutter-sm text-on-surface-variant",
  secondary:
    "min-h-[44px] border border-outline-variant bg-surface-container-lowest px-gutter-lg py-gutter-sm text-on-surface shadow-sm transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:bg-surface-container-low focus-visible:ring-primary",
  soft: "min-h-[44px] bg-primary-soft px-gutter-lg py-gutter-sm text-on-primary-soft transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:opacity-90 focus-visible:ring-primary",
  tertiary:
    "min-h-[44px] bg-transparent px-gutter-md py-gutter-sm text-primary transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:bg-primary-soft focus-visible:ring-primary",
  destructive:
    "min-h-[44px] bg-error px-gutter-lg py-gutter-sm text-on-error transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:opacity-90 focus-visible:ring-error",
  "with-icon":
    "min-h-[44px] bg-primary from-primary-start to-primary-end bg-linear-to-r px-gutter-lg py-gutter-sm text-on-primary shadow-sm transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:opacity-90 focus-visible:ring-primary",
};

export interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  /** Kiểu nút; mặc định `primary` (gradient pill). */
  variant?: ButtonVariant;
  children?: ReactNode;
  /** Icon đứng trước chữ. Với `with-icon`, mặc định là `Plus`. */
  iconLeft?: LucideIcon;
  /** Icon đứng sau chữ. Mặc định là `ArrowRight` cho họ primary. */
  iconRight?: LucideIcon;
  /** Bật/tắt mũi tên mặc định (mặc định bật cho `primary`, `with-icon`). */
  showArrow?: boolean;
  /** Kéo giãn hết chiều ngang khung chứa. */
  fullWidth?: boolean;
}

/**
 * Nút dạng viên thuốc theo Stitch:
 * primary (gradient hồng → cam + mũi tên), primary-disabled, secondary,
 * soft, tertiary, destructive, with-icon (Plus + chữ + mũi tên).
 */
export function Button({
  variant = "primary",
  children,
  iconLeft,
  iconRight,
  showArrow,
  fullWidth = false,
  className,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  const isPrimaryFamily = variant === "primary" || variant === "with-icon";
  const resolvedVariant: ButtonVariant =
    disabled && isPrimaryFamily ? "primary-disabled" : variant;
  const isDisabled = disabled || variant === "primary-disabled";

  const LeftIcon = iconLeft ?? (variant === "with-icon" ? Plus : undefined);
  const arrowDefault = isPrimaryFamily || variant === "primary-disabled";
  const ArrowIcon =
    iconRight ?? ((showArrow ?? arrowDefault) ? ArrowRight : undefined);

  return (
    <button
      {...rest}
      type={type}
      disabled={isDisabled}
      className={cn(
        BASE_CLASSES,
        VARIANT_CLASSES[resolvedVariant],
        fullWidth && "w-full",
        isDisabled &&
          resolvedVariant !== "primary-disabled" &&
          "cursor-not-allowed opacity-50",
        className,
      )}
    >
      {LeftIcon && (
        <LeftIcon
          className={cn(
            "shrink-0",
            variant === "with-icon" ? "size-5" : "size-[18px]",
          )}
          aria-hidden="true"
        />
      )}
      {children != null && <span>{children}</span>}
      {ArrowIcon && (
        <ArrowIcon className="size-[18px] shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label"
> {
  icon: LucideIcon;
  /** Nhãn truy cập cho `aria-label`. */
  label: string;
}

/** Nút tròn 44px viền mảnh, dùng cho hành động icon (ví dụ: Cài đặt). */
export function IconButton({
  icon: Icon,
  label,
  className,
  disabled,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      disabled={disabled}
      className={cn(
        "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low focus-visible:ring-primary inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border shadow-sm transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <Icon className="size-[22px] shrink-0" aria-hidden="true" />
    </button>
  );
}

export interface FabProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "aria-label"
> {
  /** Icon bên trong, mặc định `Plus`. */
  icon?: LucideIcon;
  /** Nhãn truy cập cho `aria-label`. */
  label: string;
}

/** Nút "+" tròn nổi 56px với gradient hồng → cam. */
export function Fab({
  icon: Icon = Plus,
  label,
  className,
  disabled,
  type = "button",
  ...rest
}: FabProps) {
  return (
    <button
      {...rest}
      type={type}
      aria-label={label}
      disabled={disabled}
      className={cn(
        "bg-primary from-primary-start to-primary-end text-on-primary focus-visible:ring-primary inline-flex h-[56px] w-[56px] items-center justify-center rounded-full bg-linear-to-br shadow-md transition-transform duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] hover:scale-105 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        disabled && "cursor-not-allowed opacity-50 hover:scale-100",
        className,
      )}
    >
      <Icon className="size-7 shrink-0" aria-hidden="true" />
    </button>
  );
}
