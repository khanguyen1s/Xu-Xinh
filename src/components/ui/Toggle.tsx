import type { ButtonHTMLAttributes } from "react";
import { cn } from "./cn";

export interface ToggleProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onChange" | "role" | "type" | "aria-checked"
> {
  /** Trạng thái bật (`true`) / tắt (`false`). */
  checked: boolean;
  /** Gọi với trạng thái đảo ngược khi người dùng bấm. */
  onChange?: (checked: boolean) => void;
  /** Nhãn truy cập cho `aria-label` (bắt buộc trên thực tế). */
  label?: string;
}

/**
 * Công tắc bật/tắt dạng viên thuốc — `<button role="switch" aria-checked>`.
 * Bật: gradient hồng → cam; tắt: `bg-surface-container-high`.
 */
export function Toggle({
  checked,
  onChange,
  onClick,
  label,
  disabled,
  className,
  ...rest
}: ToggleProps) {
  return (
    <button
      {...rest}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          onChange?.(!checked);
        }
      }}
      className={cn(
        "focus-visible:ring-primary relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
        checked
          ? "bg-primary from-primary-start to-primary-end bg-linear-to-r"
          : "bg-surface-container-high",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "bg-surface-container-lowest h-5 w-5 rounded-full shadow-sm transition-transform duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)]",
          checked ? "translate-x-5" : "translate-x-0",
        )}
      />
    </button>
  );
}
