import type { SubmitEvent } from "react";
import { X } from "lucide-react";
import { Button, IconButton, InputField, Title, Toggle } from "../ui/index.ts";
import { CATEGORIES, type Category } from "../../utils/db.ts";

const SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export type ExpenseFieldKey = "description" | "amount" | "date";
export type ExpenseFieldErrors = Partial<Record<ExpenseFieldKey, string>>;

interface ExpenseFormPanelProps {
  isAddMode: boolean;
  description: string;
  amount: string;
  date: string;
  category: Category;
  isFixed: boolean;
  fieldErrors: ExpenseFieldErrors;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
  onDescriptionChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onCategoryChange: (value: Category) => void;
  onIsFixedChange: (checked: boolean) => void;
}

export function ExpenseFormPanel({
  isAddMode,
  description,
  amount,
  date,
  category,
  isFixed,
  fieldErrors,
  submitting,
  onClose,
  onSubmit,
  onDescriptionChange,
  onAmountChange,
  onDateChange,
  onCategoryChange,
  onIsFixedChange,
}: ExpenseFormPanelProps) {
  return (
    <section
      id="expense-form-panel"
      aria-labelledby="expense-form-title"
      className="gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
    >
      <header className="gap-gutter-sm flex items-center justify-between">
        <Title as="h2" size="lg" id="expense-form-title">
          {isAddMode ? "Thêm khoản chi" : "Sửa khoản chi"}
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
          label="Mô tả"
          value={description}
          onChange={(event) => onDescriptionChange(event.target.value)}
          placeholder="Ví dụ: Cơm trưa, Tiền trọ..."
          hint={null}
          error={fieldErrors.description ?? null}
          autoComplete="off"
          disabled={submitting}
        />

        <div className="gap-gutter-md grid grid-cols-1 sm:grid-cols-2">
          <InputField
            label="Số tiền (VNĐ)"
            variant="amount"
            type="text"
            inputMode="numeric"
            value={amount}
            onChange={(event) =>
              // Chỉ giữ chữ số để người dùng gõ "45.000" hay "45,000" đều
              // thành 45000 (expenseInputSchema coerce chuỗi số nguyên).
              onAmountChange(event.target.value.replace(/\D/g, ""))
            }
            placeholder="Ví dụ: 35000"
            hint={null}
            error={fieldErrors.amount ?? null}
            disabled={submitting}
          />
          <InputField
            label="Ngày"
            type="date"
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
            hint={null}
            error={fieldErrors.date ?? null}
            disabled={submitting}
            className="tabular-nums"
          />
        </div>

        {!isAddMode && (
          <label className="gap-gutter-xs flex flex-col">
            <span className="text-label-md text-on-surface font-medium">
              Nhóm (sửa nếu phân loại sai)
            </span>
            <select
              value={category}
              onChange={(event) =>
                onCategoryChange(event.target.value as Category)
              }
              disabled={submitting}
              className={SELECT_CLASSES}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <span className="text-body-md text-on-surface-variant font-normal">
              Chọn nhóm khác để ghi nhớ cách phân loại cho mô tả này.
            </span>
          </label>
        )}

        <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-md flex items-center justify-between rounded-xl">
          <div className="flex flex-col">
            <span className="text-label-lg text-on-surface font-medium">
              Khoản cố định
            </span>
            <span className="text-body-md text-on-surface-variant font-normal">
              Lặp lại hàng tháng như tiền trọ, gói mạng
            </span>
          </div>
          <Toggle
            checked={isFixed}
            onChange={onIsFixedChange}
            label="Khoản cố định"
            disabled={submitting}
          />
        </div>

        {submitting && isAddMode && (
          <p
            role="status"
            className="text-body-md text-on-surface-variant font-normal"
          >
            Có thể mất vài giây nếu đang dùng AI
          </p>
        )}

        <footer className="gap-gutter-sm pt-gutter-xs flex flex-wrap items-center justify-end">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Huỷ
          </Button>
          <Button type="submit" disabled={submitting} showArrow>
            {submitting
              ? isAddMode
                ? "Đang phân loại..."
                : "Đang lưu..."
              : "Lưu"}
          </Button>
        </footer>
      </form>
    </section>
  );
}
