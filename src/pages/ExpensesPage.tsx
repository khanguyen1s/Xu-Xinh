import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { DeleteExpenseDialog } from "../components/expenses/DeleteExpenseDialog.tsx";
import {
  ExpenseFormPanel,
  type ExpenseFieldErrors,
  type ExpenseFieldKey,
} from "../components/expenses/ExpenseFormPanel.tsx";
import { CATEGORY_ICONS, ExpenseBadges } from "../components/expenseMeta.tsx";
import { Button, Card, Display, ExpenseRow } from "../components/ui/index.ts";
import { expenseInputSchema } from "../schema/expense.ts";
import { monthlyUsage } from "../services/budgetService.ts";
import { getBudget } from "../services/budgetStorage.ts";
import {
  addExpense,
  deleteExpense,
  listExpenses,
  recategorizeExpense,
  updateExpenseFields,
} from "../services/expenseService.ts";
import {
  CATEGORIES,
  type Category,
  type Expense,
  type ExpenseSource,
} from "../utils/db.ts";
import {
  MONTH_PATTERN,
  currentMonth,
  formatDateLabel,
  formatVnd,
  todayIso,
} from "../utils/format.ts";

type FormMode = { kind: "add" } | { kind: "edit"; expense: Expense };

const SOURCE_LABELS: Record<ExpenseSource, string> = {
  ai: "AI",
  rule: "quy tắc từ khóa",
  user: "nhóm bạn đã sửa trước đó",
};

export default function ExpensesPage() {
  const [month, setMonth] = useState<string>(() => currentMonth());
  const [formMode, setFormMode] = useState<FormMode | null>(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => todayIso());
  const [isFixed, setIsFixed] = useState(false);
  const [category, setCategory] = useState<Category>(CATEGORIES[0]);
  const [fieldErrors, setFieldErrors] = useState<ExpenseFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const data = useLiveQuery(async () => {
    const [expenses, budget] = await Promise.all([
      listExpenses(month),
      getBudget(month),
    ]);
    return { expenses, usage: budget ? monthlyUsage(expenses, budget) : null };
  }, [month]);
  const expenses = data?.expenses;

  function clearFieldError(key: ExpenseFieldKey) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function resetFormFields() {
    setDescription("");
    setAmount("");
    setDate(todayIso());
    setIsFixed(false);
    setCategory(CATEGORIES[0]);
    setFieldErrors({});
  }

  function closeForm() {
    setFormMode(null);
    resetFormFields();
  }

  function openAddForm() {
    if (submitting || deleting) return;
    setFormMode({ kind: "add" });
    resetFormFields();
    setDeleteTarget(null);
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  function openEditForm(expense: Expense) {
    if (submitting || deleting) return;
    setFormMode({ kind: "edit", expense });
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setDate(expense.date);
    setIsFixed(expense.isFixed);
    setCategory(expense.category);
    setFieldErrors({});
    setDeleteTarget(null);
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  function requestDelete(expense: Expense) {
    if (submitting || deleting) return;
    if (formMode) {
      closeForm();
    }
    setDeleteTarget(expense);
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  function handleMonthChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    // Bỏ qua giá trị rỗng/không đủ dạng để danh sách luôn lọc theo một tháng.
    if (!MONTH_PATTERN.test(value)) return;
    setMonth(value);
    setDeleteTarget(null);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formMode || submitting) return;

    setErrorMessage(null);
    setSuccessMessage(null);

    // Validate bằng đúng schema của service trước để hiển thị lỗi theo từng ô.
    // Số tiền giữ nguyên chuỗi người dùng nhập; expenseInputSchema tự ép kiểu.
    const parsed = expenseInputSchema.safeParse({
      description,
      amount,
      date,
      isFixed,
    });
    if (!parsed.success) {
      const nextErrors: ExpenseFieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          (key === "description" || key === "amount" || key === "date") &&
          nextErrors[key] === undefined
        ) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      if (formMode.kind === "add") {
        const saved = await addExpense(parsed.data);
        setSuccessMessage(
          `Đã thêm khoản chi — phân loại: ${saved.category} (${SOURCE_LABELS[saved.source]})`,
        );
        setMonth(saved.date.slice(0, 7));
        closeForm();
      } else {
        const original = formMode.expense;
        let saved: Expense;
        if (category !== original.category) {
          // Người dùng sửa tay nhóm: cập nhật các trường trước (mô tả mới có
          // thể được phân loại lại), rồi ghi đè nhóm đã chọn + lưu correction.
          await updateExpenseFields(original.id, parsed.data);
          saved = await recategorizeExpense(original.id, category);
        } else {
          saved = await updateExpenseFields(original.id, parsed.data);
        }
        setSuccessMessage(
          `Đã cập nhật khoản chi — phân loại: ${saved.category} (${SOURCE_LABELS[saved.source]})`,
        );
        setMonth(saved.date.slice(0, 7));
        closeForm();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không lưu được khoản chi. Vui lòng thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget || deleting) return;
    const target = deleteTarget;
    setDeleting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      await deleteExpense(target.id);
      setDeleteTarget(null);
      setSuccessMessage(`Đã xoá khoản chi "${target.description}".`);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không xoá được khoản chi. Vui lòng thử lại.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const isAddMode = formMode?.kind === "add";

  return (
    <section
      className="gap-gutter-lg mx-auto flex max-w-5xl flex-col"
      aria-label="Khoản chi"
    >
      <header className="gap-gutter-md flex flex-wrap items-center justify-between">
        <Display accent="chi">Khoản</Display>
        <div className="gap-gutter-sm flex flex-wrap items-center">
          <label className="flex items-center">
            <span className="sr-only">Lọc theo tháng</span>
            <input
              type="month"
              value={month}
              onChange={handleMonthChange}
              aria-label="Lọc theo tháng"
              className="text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 rounded-lg border font-normal tabular-nums transition-colors focus:ring-2 focus:outline-none"
            />
          </label>
          <Button
            variant="with-icon"
            onClick={openAddForm}
            disabled={submitting || deleting}
            aria-expanded={isAddMode}
            aria-controls="expense-form-panel"
          >
            Thêm khoản chi
          </Button>
        </div>
      </header>

      <MonthlyBudgetAlert usage={data?.usage ?? null} />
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

      {formMode && (
        <ExpenseFormPanel
          isAddMode={isAddMode}
          description={description}
          amount={amount}
          date={date}
          category={category}
          isFixed={isFixed}
          fieldErrors={fieldErrors}
          submitting={submitting}
          onClose={closeForm}
          onSubmit={handleSubmit}
          onDescriptionChange={(value) => {
            setDescription(value);
            clearFieldError("description");
          }}
          onAmountChange={(value) => {
            setAmount(value);
            clearFieldError("amount");
          }}
          onDateChange={(value) => {
            setDate(value);
            clearFieldError("date");
          }}
          onCategoryChange={setCategory}
          onIsFixedChange={setIsFixed}
        />
      )}

      {deleteTarget && (
        <DeleteExpenseDialog
          target={deleteTarget}
          deleting={deleting}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}

      {expenses === undefined ? (
        <p
          role="status"
          className="text-body-md text-on-surface-variant font-normal"
        >
          Đang tải...
        </p>
      ) : expenses.length === 0 ? (
        <Card
          variant="action"
          badge={null}
          title="Chưa có khoản chi nào trong tháng này"
          description="Bắt đầu ghi lại các khoản chi hằng ngày để theo dõi ngân sách dễ dàng hơn."
          actionLabel="Thêm khoản chi"
          onAction={openAddForm}
        />
      ) : (
        <section
          aria-label="Danh sách khoản chi"
          className="gap-gutter-sm flex flex-col"
        >
          {expenses.map((expense) => (
            <ExpenseRow
              key={expense.id}
              description={expense.description}
              category={expense.category}
              date={formatDateLabel(expense.date)}
              amount={formatVnd(expense.amount)}
              icon={CATEGORY_ICONS[expense.category]}
              badges={<ExpenseBadges expense={expense} />}
              onEdit={() => openEditForm(expense)}
              onDelete={() => requestDelete(expense)}
            />
          ))}
        </section>
      )}
    </section>
  );
}
