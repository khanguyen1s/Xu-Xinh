import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { CircleDollarSign, Search, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

export type InputFieldVariant =
  "text" | "error" | "disabled" | "icon" | "amount";

const DEFAULT_PLACEHOLDER: Partial<Record<InputFieldVariant, string>> = {
  text: "Ví dụ: Cơm trưa căn tin",
  icon: "Tìm theo tên hoặc danh mục...",
  amount: "1.500.000đ",
};

const DEFAULT_HINT: Partial<Record<InputFieldVariant, string>> = {
  text: "Nhập ngắn gọn để dễ tìm lại",
  disabled: "Cố định theo cài đặt chung",
  icon: "Ví dụ: Trà sữa, Gửi xe",
  amount: "Tính theo đồng Việt Nam (đ)",
};

const DEFAULT_ERROR = "Vui lòng nhập số tiền lớn hơn 0đ";

export interface InputFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
  label: string;
  /** Biến thể hiển thị; mặc định `text`. */
  variant?: InputFieldVariant;
  /** Dòng gợi ý dưới ô nhập. Truyền `null` để ẩn. */
  hint?: ReactNode;
  /**
   * Thông báo lỗi (role="alert"). Khi có giá trị (hoặc variant `error`),
   * ô nhập chuyển sang trạng thái lỗi. Truyền `null` để ẩn thông báo.
   */
  error?: ReactNode;
  /** Icon dẫn đầu; mặc định `Search` cho `icon`, `CircleDollarSign` cho `amount`. */
  icon?: LucideIcon;
  /** Lớp CSS cho `<label>` bọc ngoài. */
  containerClassName?: string;
}

/**
 * Ô nhập liệu bo góc 16px theo Stitch: text, error, disabled, icon, amount.
 * Hỗ trợ đầy đủ thuộc tính `<input>` (value, onChange, name, placeholder...).
 */
export function InputField({
  label,
  variant = "text",
  hint,
  error,
  icon,
  containerClassName,
  className,
  id,
  type,
  inputMode,
  placeholder,
  disabled,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...rest
}: InputFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;

  const isDisabled = disabled || variant === "disabled";
  const hasErrorProp = error !== undefined && error !== null && error !== false;
  const isError = variant === "error" || hasErrorProp;
  const resolvedError =
    error === undefined ? (variant === "error" ? DEFAULT_ERROR : null) : error;
  const hasErrorMessage = resolvedError !== null && resolvedError !== false;
  const resolvedHint =
    hint === undefined ? (DEFAULT_HINT[variant] ?? null) : hint;
  const hasHint =
    !isError && resolvedHint !== null && resolvedHint !== undefined;

  const LeadingIcon =
    icon ??
    (variant === "icon"
      ? Search
      : variant === "amount"
        ? CircleDollarSign
        : undefined);

  const resolvedType = type ?? (variant === "icon" ? "search" : "text");
  const resolvedInputMode =
    inputMode ?? (variant === "amount" ? "numeric" : undefined);
  const resolvedPlaceholder =
    placeholder ?? DEFAULT_PLACEHOLDER[variant] ?? undefined;

  const describedBy =
    ariaDescribedBy ??
    (hasErrorMessage ? errorId : hasHint ? hintId : undefined);

  const iconColorClass = isError
    ? "text-error"
    : variant === "amount"
      ? "text-primary"
      : "text-on-surface-variant";

  const stateClasses = isDisabled
    ? "cursor-not-allowed border border-outline-variant bg-surface-container-low text-on-surface-variant"
    : isError
      ? "border border-error bg-error-container text-on-error-container tabular-nums placeholder:text-on-error-container/70 focus:border-error focus:ring-2 focus:ring-error-container focus:outline-none"
      : "border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus:border-primary focus:ring-2 focus:ring-primary-soft focus:outline-none";

  const inputElement = (
    <input
      {...rest}
      id={fieldId}
      type={resolvedType}
      inputMode={resolvedInputMode}
      placeholder={resolvedPlaceholder}
      disabled={isDisabled}
      aria-invalid={ariaInvalid ?? (isError ? true : undefined)}
      aria-describedby={describedBy}
      className={cn(
        "py-gutter-sm text-body-md min-h-[44px] w-full rounded-lg font-normal",
        LeadingIcon ? "pr-gutter-md pl-11" : "px-gutter-md",
        stateClasses,
        variant === "amount" && !isError && "tabular-nums",
        className,
      )}
    />
  );

  return (
    <label
      htmlFor={fieldId}
      className={cn("gap-gutter-xs flex flex-col", containerClassName)}
    >
      <span
        className={cn(
          "text-label-md font-medium",
          isDisabled ? "text-on-surface-variant" : "text-on-surface",
        )}
      >
        {label}
      </span>
      {LeadingIcon ? (
        <div className="relative flex items-center">
          <LeadingIcon
            className={cn(
              "left-gutter-md pointer-events-none absolute size-5 shrink-0",
              iconColorClass,
            )}
            aria-hidden="true"
          />
          {inputElement}
        </div>
      ) : (
        inputElement
      )}
      {isError && hasErrorMessage ? (
        <span
          id={errorId}
          role="alert"
          className="text-label-md text-error font-medium"
        >
          {resolvedError}
        </span>
      ) : hasHint ? (
        <span
          id={hintId}
          className="text-body-md text-on-surface-variant font-normal"
        >
          {resolvedHint}
        </span>
      ) : null}
    </label>
  );
}
