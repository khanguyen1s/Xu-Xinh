import { useId } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { Toggle } from "./Toggle";
import { cn } from "./cn";

export interface SettingsCardProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "title" | "onChange"
> {
  title?: string;
  description?: ReactNode;
  /** Nhãn dòng cài đặt và `aria-label` cho công tắc. */
  label?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  /** Nội dung bổ sung (ví dụ các dòng cài đặt khác) đặt sau dòng công tắc mặc định. */
  children?: ReactNode;
}

/**
 * Thẻ cài đặt chuẩn theo Stitch: tiêu đề, mô tả và một dòng cài đặt có công tắc.
 */
export function SettingsCard({
  title = "Phân loại tự động",
  description = "Tự động nhận diện nhóm chi tiêu phù hợp khi bạn nhập mô tả khoản chi mới.",
  label = "Dùng AI gợi ý nhóm cho khoản chi",
  checked = true,
  onChange,
  disabled = false,
  children,
  className,
  ...rest
}: SettingsCardProps) {
  const headingId = useId();

  return (
    <section
      {...rest}
      aria-labelledby={headingId}
      className={cn(
        "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2",
        className,
      )}
    >
      <div className="gap-gutter-xs flex flex-col">
        <h3
          id={headingId}
          className="text-title-lg text-on-surface font-medium"
        >
          {title}
        </h3>
        {description != null && description !== false && (
          <p className="text-body-md text-on-surface-variant font-normal">
            {description}
          </p>
        )}
      </div>
      <div className="gap-gutter-md bg-surface-container-low px-gutter-md py-gutter-sm flex items-center justify-between rounded-xl">
        <span className="text-label-lg text-on-surface font-medium">
          {label}
        </span>
        <Toggle
          checked={checked}
          onChange={onChange}
          label={label}
          disabled={disabled}
        />
      </div>
      {children}
    </section>
  );
}
