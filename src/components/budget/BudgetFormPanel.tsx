import { useEffect, type ReactNode, type SubmitEvent } from "react";
import { CircleAlert, X } from "lucide-react";
import { methodNames, type Method } from "../../services/budgetPlans.ts";
import { Button, IconButton, InputField, Label, Title } from "../ui/index.ts";
import { CATEGORIES, type Category } from "../../utils/db.ts";
import { VND_FORMATTER, formatMonthLabel } from "../../utils/format.ts";
import { PlanPreview } from "./PlanPreview.tsx";
import {
  MONTH_SELECT_CLASSES,
  type FieldErrors,
} from "./budgetHelpers.ts";

interface BudgetModalShellProps {
  role?: "dialog" | "alertdialog";
  labelledBy: string;
  describedBy?: string;
  busy?: boolean;
  /** Biểu mẫu ngân sách rộng hơn hộp xác nhận để chứa lưới 11 nhóm. */
  size?: "form" | "confirm";
  onDismiss: () => void;
  children: ReactNode;
}

/**
 * Vỏ modal/bottom sheet cho biểu mẫu ngân sách và hộp xác nhận xoá theo cùng
 * pattern Khoản chi: mobile trượt từ đáy, từ sm:+ căn giữa màn hình. Overlay
 * tối mờ đóng khi click; Escape cũng đóng nhưng không đóng khi đang bận.
 */
export function BudgetModalShell({
  role = "dialog",
  labelledBy,
  describedBy,
  busy = false,
  size = "confirm",
  onDismiss,
  children,
}: BudgetModalShellProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !busy) {
        onDismiss();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [busy, onDismiss]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-gutter-lg">
      <div
        aria-hidden="true"
        onClick={() => {
          if (!busy) onDismiss();
        }}
        className="animate-fade-in absolute inset-0 bg-black/30"
      />
      <div
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className={`animate-sheet-up sm:animate-modal-in border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-3 relative z-10 flex max-h-[90dvh] w-full flex-col overflow-y-auto rounded-t-2xl border sm:rounded-2xl ${
          size === "form" ? "sm:max-w-2xl" : "sm:max-w-lg"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

interface BudgetFormPanelProps {
  isEditing: boolean;
  month: string;
  monthOptions: readonly string[];
  totalInput: string;
  method: Method | null;
  amount: number;
  limitInputs: Record<Category, string>;
  fieldErrors: FieldErrors;
  /** Lỗi tổng hạn mức các nhóm vượt tổng ngân sách tháng (role="alert"). */
  groupTotalError?: string | null;
  submitting: boolean;
  /** Lỗi lưu ngân sách (role="alert") hiển thị ngay trong modal. */
  errorMessage?: string | null;
  onClose: () => void;
  onMonthChange: (month: string) => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  onTotalChange: (value: string) => void;
  onMethodChange: (method: Method | null) => void;
  onCustomizeFromPlan: () => void;
  onCategoryLimitChange: (category: Category, value: string) => void;
}

export function BudgetFormPanel({
  isEditing,
  month,
  monthOptions,
  totalInput,
  method,
  amount,
  limitInputs,
  fieldErrors,
  groupTotalError = null,
  submitting,
  errorMessage = null,
  onClose,
  onMonthChange,
  onSubmit,
  onTotalChange,
  onMethodChange,
  onCustomizeFromPlan,
  onCategoryLimitChange,
}: BudgetFormPanelProps) {
  return (
    <BudgetModalShell
      labelledBy="budget-form-title"
      busy={submitting}
      size="form"
      onDismiss={onClose}
    >
      <header className="gap-gutter-sm flex items-center justify-between">
        <Title as="h2" size="lg" id="budget-form-title">
          {isEditing ? "Sửa ngân sách" : "Đặt ngân sách"}
        </Title>
        <IconButton
          icon={X}
          label="Đóng biểu mẫu"
          onClick={onClose}
          disabled={submitting}
        />
      </header>

      <form
        id="budget-form-panel"
        onSubmit={onSubmit}
        noValidate
        className="gap-gutter-md flex flex-col"
      >
        <label className="gap-gutter-xs flex flex-col">
          <span className="text-label-md text-on-surface font-medium">
            Tháng
          </span>
          <select
            value={month}
            onChange={(event) => onMonthChange(event.target.value)}
            disabled={submitting}
            className={MONTH_SELECT_CLASSES}
          >
            {monthOptions.map((option) => (
              <option key={option} value={option}>
                Tháng {formatMonthLabel(option)}
              </option>
            ))}
          </select>
        </label>

        <InputField
          label="Tổng ngân sách (VNĐ)"
          variant="amount"
          type="text"
          inputMode="numeric"
          value={totalInput}
          onChange={(event) => onTotalChange(event.target.value)}
          placeholder="Ví dụ: 3.000.000"
          hint={null}
          error={fieldErrors.total ?? null}
          disabled={submitting}
          autoComplete="off"
          autoFocus
        />

        <fieldset
          disabled={submitting}
          className="flex min-w-0 flex-col gap-3"
        >
          <legend className="mb-3 text-label-lg text-on-surface font-medium">
            Cách chia ngân sách
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {([null, "50-30-20", "jars"] as const).map((option) => (
              <button
                type="button"
                key={option ?? "manual"}
                aria-pressed={method === option}
                onClick={() => onMethodChange(option)}
                className={`min-h-11 cursor-pointer rounded-full border px-3 py-2.5 text-label-lg font-medium transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none ${
                  method === option
                    ? "border-primary bg-primary-soft text-on-primary-soft shadow-elevation-1"
                    : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
                }`}
              >
                {option ? methodNames[option] : "Tự chia"}
              </button>
            ))}
          </div>
          {method && (
            <>
              <PlanPreview method={method} total={amount} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-on-surface-variant text-body-md font-normal">
                  Hạn mức từng nhóm bên dưới là gợi ý. Mẫu chỉ áp dụng khi lưu.
                </p>
                <button
                  type="button"
                  className="text-primary text-label-lg cursor-pointer font-medium underline underline-offset-4 disabled:opacity-50"
                  disabled={!amount || submitting}
                  onClick={onCustomizeFromPlan}
                >
                  Tùy chỉnh từ mẫu
                </button>
              </div>
            </>
          )}
        </fieldset>

        <div className="gap-gutter-xs flex flex-col">
          <Label size="lg" tone="default">
            Ngân sách từng nhóm{" "}
            <span className="text-body-md text-on-surface-variant font-normal">
              {method ? "(theo mẫu)" : "(không bắt buộc)"}
            </span>
          </Label>
          <div className="gap-gutter-sm mt-gutter-xs grid grid-cols-1 sm:grid-cols-2">
            {CATEGORIES.map((category) => (
              <InputField
                key={category}
                label={category}
                type="text"
                inputMode="numeric"
                readOnly={!!method}
                value={
                  method && limitInputs[category]
                    ? VND_FORMATTER.format(Number(limitInputs[category]))
                    : limitInputs[category]
                }
                onChange={(event) =>
                  onCategoryLimitChange(category, event.target.value)
                }
                placeholder={method ? "Chưa phân bổ" : "Không bắt buộc"}
                hint={null}
                error={fieldErrors[category] ?? null}
                disabled={submitting}
                autoComplete="off"
                className="tabular-nums"
              />
            ))}
          </div>
        </div>

        {groupTotalError && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container border-error/30 p-gutter-md gap-gutter-sm flex items-start rounded-xl border"
          >
            <CircleAlert
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <p className="text-body-md font-normal">{groupTotalError}</p>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="bg-error-container text-on-error-container p-gutter-md text-body-md rounded-xl font-normal"
          >
            {errorMessage}
          </div>
        )}

        <footer className="gap-gutter-sm border-outline-variant pt-gutter-md flex flex-wrap items-center justify-end border-t">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Huỷ
          </Button>
          <Button type="submit" disabled={submitting} showArrow>
            {submitting ? "Đang lưu..." : "Lưu"}
          </Button>
        </footer>
      </form>
    </BudgetModalShell>
  );
}
