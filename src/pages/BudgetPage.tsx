import { useEffect, useState, type ChangeEvent, type SubmitEvent } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Pencil, Trash2 } from "lucide-react";
import { BudgetFormPanel } from "../components/budget/BudgetFormPanel.tsx";
import { BudgetOverview } from "../components/budget/BudgetOverview.tsx";
import { DeleteBudgetDialog } from "../components/budget/DeleteBudgetDialog.tsx";
import {
  MONTH_INPUT_CLASSES,
  emptyLimitInputs,
  parseOptionalAmount,
  type FieldErrors,
} from "../components/budget/budgetHelpers.ts";
import { Body, Button, Card, Display } from "../components/ui/index.ts";
import { budgetSchema } from "../schema/budget.ts";
import { allocateBudget, type Method } from "../services/budgetPlans.ts";
import {
  deleteBudget,
  getBudget,
  listFixedExpenses,
  saveBudget,
} from "../services/budgetStorage.ts";
import {
  DEFAULT_TASTE_TYPE,
  getSavedProfile,
} from "../services/tasteService.ts";
import {
  CATEGORIES,
  db,
  type Budget,
  type Category,
  type SpendingType,
} from "../utils/db.ts";
import {
  MONTH_PATTERN,
  currentMonth,
  formatMonthLabel,
} from "../utils/format.ts";

export default function BudgetPage() {
  const [month, setMonth] = useState<string>(() => currentMonth());
  const [tasteType, setTasteType] = useState<SpendingType>(DEFAULT_TASTE_TYPE);

  const [formOpen, setFormOpen] = useState(false);
  const [totalInput, setTotalInput] = useState("");
  const [method, setMethod] = useState<Method | null>(null);
  const [manualInputs, setLimitInputs] = useState<Record<Category, string>>(
    () => emptyLimitInputs(),
  );
  const amount = Math.max(0, parseOptionalAmount(totalInput).value ?? 0);
  const limitInputs = { ...manualInputs };
  if (method) {
    const plan = allocateBudget(method, amount);
    for (const category of CATEGORIES) {
      const limit = plan.limits[category];
      limitInputs[category] = limit && amount ? String(limit) : "";
    }
  }
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const data = useLiveQuery(async () => {
    const [budget, allExpenses, fixedExpenses] = await Promise.all([
      getBudget(month),
      db.expenses.toArray(),
      listFixedExpenses(month),
    ]);
    return {
      budget,
      expenses: allExpenses.filter((expense) => expense.date.startsWith(month)),
      fixedExpenses,
    };
  }, [month]);

  // Đọc khẩu vị đã lưu một lần lúc mở trang; chưa khảo sát thì dùng Cân bằng.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await getSavedProfile();
        if (active && profile) {
          setTasteType(profile.type);
        }
      } catch {
        // Không đọc được hồ sơ thì giữ khẩu vị mặc định
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const budget = data?.budget ?? null;

  function clearFieldError(key: "total" | Category) {
    setFieldErrors((prev) => {
      if (prev[key] === undefined) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function resetFormFields() {
    setFormOpen(false);
    setFieldErrors({});
    setTotalInput("");
    setLimitInputs(emptyLimitInputs());
  }

  function closeForm() {
    if (submitting) return;
    resetFormFields();
  }

  function openForm(existing: Budget | null) {
    if (submitting || deleting) return;
    setMethod(existing?.method ?? null);
    if (existing) {
      setTotalInput(String(existing.total));
      const nextLimits = emptyLimitInputs();
      for (const category of CATEGORIES) {
        const limit = existing.categoryLimits[category];
        if (limit !== undefined) nextLimits[category] = String(limit);
      }
      setLimitInputs(nextLimits);
    } else {
      setTotalInput("");
      setLimitInputs(emptyLimitInputs());
    }
    setFieldErrors({});
    setConfirmDelete(false);
    setSuccessMessage(null);
    setErrorMessage(null);
    setFormOpen(true);
  }

  function requestDelete() {
    if (submitting || deleting) return;
    resetFormFields();
    setConfirmDelete(true);
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  function handleMonthChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    // Bỏ qua giá trị rỗng/không đủ dạng để luôn lọc theo một tháng hợp lệ.
    if (!MONTH_PATTERN.test(value)) return;
    setMonth(value);
    setFormOpen(false);
    setFieldErrors({});
    setConfirmDelete(false);
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    const nextErrors: FieldErrors = {};
    const totalField = parseOptionalAmount(totalInput);
    if (totalField.error !== undefined) {
      nextErrors.total = totalField.error;
    } else if (totalField.value === null) {
      nextErrors.total = "Vui lòng nhập hạn mức tổng tháng";
    }

    if (method && totalField.value === 0)
      nextErrors.total = "Nhập ngân sách lớn hơn 0đ để chia theo mẫu.";
    const categoryLimits: Partial<Record<Category, number>> = {};
    for (const category of CATEGORIES) {
      const field = parseOptionalAmount(limitInputs[category]);
      if (field.error !== undefined) {
        nextErrors[category] = field.error;
      } else if (field.value !== null) {
        categoryLimits[category] = field.value;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    const parsed = budgetSchema.safeParse({
      month,
      total: totalField.value,
      ...(method ? { method } : {}),
      categoryLimits,
    });
    if (!parsed.success) {
      const schemaErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const [head, second] = issue.path;
        if (head === "total" && schemaErrors.total === undefined) {
          schemaErrors.total = issue.message;
        } else if (
          head === "categoryLimits" &&
          typeof second === "string" &&
          schemaErrors[second as Category] === undefined
        ) {
          schemaErrors[second as Category] = issue.message;
        }
      }
      setFieldErrors(schemaErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await saveBudget(parsed.data);
      resetFormFields();
      setSuccessMessage(`Đã lưu ngân sách tháng ${formatMonthLabel(month)}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không lưu được ngân sách. Vui lòng thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (deleting) return;
    setDeleting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await deleteBudget(month);
      setConfirmDelete(false);
      setSuccessMessage(`Đã xoá ngân sách tháng ${formatMonthLabel(month)}.`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không xoá được ngân sách. Vui lòng thử lại.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const busy = submitting || deleting;

  return (
    <section
      className="gap-gutter-lg mx-auto flex max-w-5xl flex-col"
      aria-label="Ngân sách"
    >
      <header className="gap-gutter-md flex flex-wrap items-center justify-between">
        <div className="gap-gutter-xs flex flex-col">
          <Display accent="sách">Ngân</Display>
          <Body>Quản lý hạn mức chi tiêu hằng tháng</Body>
        </div>
        <div className="gap-gutter-sm flex flex-wrap items-center">
          <label className="flex items-center">
            <span className="sr-only">Chọn tháng</span>
            <input
              type="month"
              value={month}
              onChange={handleMonthChange}
              aria-label="Chọn tháng"
              className={MONTH_INPUT_CLASSES}
            />
          </label>
          {budget && !formOpen && (
            <>
              <Button
                variant="secondary"
                iconLeft={Pencil}
                onClick={() => openForm(budget)}
                disabled={busy}
              >
                Sửa ngân sách
              </Button>
              <Button
                variant="destructive"
                iconLeft={Trash2}
                onClick={requestDelete}
                disabled={busy}
              >
                Xoá ngân sách
              </Button>
            </>
          )}
        </div>
      </header>

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-success-container text-on-success-container p-gutter-md text-body-md rounded-xl font-normal"
        >
          {successMessage}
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

      {confirmDelete && budget && (
        <DeleteBudgetDialog
          monthLabel={formatMonthLabel(month)}
          deleting={deleting}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {formOpen && (
        <BudgetFormPanel
          isEditing={Boolean(budget)}
          totalInput={totalInput}
          method={method}
          amount={amount}
          limitInputs={limitInputs}
          fieldErrors={fieldErrors}
          submitting={submitting}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onTotalChange={(value) => {
            setTotalInput(value);
            clearFieldError("total");
          }}
          onMethodChange={(option) => {
            setMethod(option);
            setFieldErrors({});
          }}
          onCustomizeFromPlan={() => {
            setLimitInputs(limitInputs);
            setMethod(null);
            setFieldErrors({});
          }}
          onCategoryLimitChange={(category, value) => {
            setLimitInputs((prev) => ({
              ...prev,
              [category]: value,
            }));
            clearFieldError(category);
          }}
        />
      )}

      {data === undefined ? (
        <p
          role="status"
          className="text-body-md text-on-surface-variant font-normal"
        >
          Đang tải ngân sách...
        </p>
      ) : data.budget === null ? (
        <Card
          variant="action"
          badge={null}
          title="Chưa đặt ngân sách cho tháng này"
          description="Đặt hạn mức tổng cho tháng này và chia theo từng nhóm chi tiêu để Xu Xinh theo dõi giúp bạn."
          actionLabel="Đặt ngân sách"
          onAction={() => openForm(null)}
        />
      ) : (
        <BudgetOverview
          budget={data.budget}
          expenses={data.expenses}
          fixedExpenses={data.fixedExpenses}
          tasteType={tasteType}
        />
      )}
    </section>
  );
}
