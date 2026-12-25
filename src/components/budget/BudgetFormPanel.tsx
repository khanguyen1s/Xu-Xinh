import type { SubmitEvent } from "react";
import { X } from "lucide-react";
import { methodNames, type Method } from "../../services/budgetPlans.ts";
import { Button, IconButton, InputField, Label, Title } from "../ui/index.ts";
import { CATEGORIES, type Category } from "../../utils/db.ts";
import { VND_FORMATTER } from "../../utils/format.ts";
import { PlanPreview } from "./PlanPreview.tsx";
import { PANEL_CLASSES, type FieldErrors } from "./budgetHelpers.ts";

interface BudgetFormPanelProps {
  isEditing: boolean;
  totalInput: string;
  method: Method | null;
  amount: number;
  limitInputs: Record<Category, string>;
  fieldErrors: FieldErrors;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  onTotalChange: (value: string) => void;
  onMethodChange: (method: Method | null) => void;
  onCustomizeFromPlan: () => void;
  onCategoryLimitChange: (category: Category, value: string) => void;
}

export function BudgetFormPanel({
  isEditing,
  totalInput,
  method,
  amount,
  limitInputs,
  fieldErrors,
  submitting,
  onClose,
  onSubmit,
  onTotalChange,
  onMethodChange,
  onCustomizeFromPlan,
  onCategoryLimitChange,
}: BudgetFormPanelProps) {
  return (
    <section
      id="budget-form-panel"
      aria-labelledby="budget-form-title"
      className={PANEL_CLASSES}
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
        onSubmit={onSubmit}
        noValidate
        className="gap-gutter-md flex flex-col"
      >
        <InputField
          label="Hạn mức tổng tháng"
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
        />

        <fieldset
          disabled={submitting}
          className="flex min-w-0 flex-col gap-3"
        >
          <legend className="mb-3 font-medium">Cách chia ngân sách</legend>
          <div className="grid grid-cols-3 gap-2">
            {([null, "50-30-20", "jars"] as const).map((option) => (
              <button
                type="button"
                key={option ?? "manual"}
                aria-pressed={method === option}
                onClick={() => onMethodChange(option)}
                className={`min-h-12 cursor-pointer rounded-xl border px-1 py-3 text-sm font-medium transition-colors sm:text-base ${method === option ? "border-primary bg-primary-soft text-on-primary-soft" : "border-outline-variant hover:bg-surface-container-low"}`}
              >
                {option ? methodNames[option] : "Tự chia"}
              </button>
            ))}
          </div>
          {method && (
            <>
              <PlanPreview method={method} total={amount} />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-on-surface-variant text-sm">
                  Hạn mức từng nhóm bên dưới là gợi ý. Mẫu chỉ áp dụng khi lưu.
                </p>
                <button
                  type="button"
                  className="text-primary cursor-pointer font-medium underline underline-offset-4 disabled:opacity-50"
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
          <div className="gap-gutter-sm grid grid-cols-1 sm:grid-cols-2">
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

        <footer className="gap-gutter-sm border-outline-variant pt-gutter-md flex flex-wrap items-center justify-end border-t">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Huỷ
          </Button>
          <Button type="submit" disabled={submitting} showArrow>
            {submitting ? "Đang lưu..." : "Lưu ngân sách"}
          </Button>
        </footer>
      </form>
    </section>
  );
}
