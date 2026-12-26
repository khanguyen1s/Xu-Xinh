import {
  useCallback,
  useMemo,
  useState,
  type ChangeEvent,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Plus, Search } from "lucide-react";
import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { DeleteExpenseDialog } from "../components/expenses/DeleteExpenseDialog.tsx";
import {
  ExpenseFormPanel,
  type ExpenseFieldErrors,
  type ExpenseFieldKey,
} from "../components/expenses/ExpenseFormPanel.tsx";
import { CATEGORY_ICONS, ExpenseBadges } from "../components/expenseMeta.tsx";
import {
  Body,
  Button,
  Display,
  ExpenseRow,
  MascotXu,
  Title,
  Toast,
} from "../components/ui/index.ts";
import { expenseInputSchema } from "../schema/expense.ts";
import { monthlyUsage } from "../services/budgetService.ts";
import { getBudget } from "../services/budgetStorage.ts";
import {
  addExpense,
  deleteExpense,
  getAllExpenses,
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
  formatMonthLabel,
  formatVnd,
  todayIso,
} from "../utils/format.ts";
import { normalizeDescriptionKey } from "../utils/normalizeDescription.ts";

type FormMode = { kind: "add" } | { kind: "edit"; expense: Expense };

const ALL_MONTHS = "all";
const ALL_CATEGORIES = "all";

const SOURCE_LABELS: Record<ExpenseSource, string> = {
  ai: "AI",
  rule: "quy tắc từ khóa",
  user: "nhóm bạn đã sửa trước đó",
};

const SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal transition-colors focus:ring-2 focus:outline-none sm:w-auto";

interface ExpenseEmptyStateProps {
  title: string;
  description: string;
  action: ReactNode;
}

function ExpenseEmptyState({
  title,
  description,
  action,
}: ExpenseEmptyStateProps) {
  return (
    <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col items-center rounded-2xl border text-center">
      <MascotXu variant="ngu" className="size-24 sm:size-28" />
      <div className="gap-gutter-xs flex flex-col items-center">
        <Title as="h2" size="lg">
          {title}
        </Title>
        <Body className="text-center">{description}</Body>
      </div>
      {action}
    </div>
  );
}

export default function ExpensesPage() {
  const [thisMonth] = useState(() => currentMonth());
  const [monthFilter, setMonthFilter] = useState<string>(thisMonth);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<Category | typeof ALL_CATEGORIES>(
    ALL_CATEGORIES,
  );

  const [formMode, setFormMode] = useState<FormMode | null>(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => todayIso());
  const [isFixed, setIsFixed] = useState(false);
  const [category, setCategory] = useState<Category | "">("");
  const [fieldErrors, setFieldErrors] = useState<ExpenseFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [justSavedId, setJustSavedId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const data = useLiveQuery(async () => {
    const allExpenses = await getAllExpenses();
    const months = Array.from(
      new Set(allExpenses.map((expense) => expense.date.slice(0, 7))),
    );
    if (!months.includes(thisMonth)) months.push(thisMonth);
    months.sort();
    months.reverse();

    const showAllMonths = monthFilter === ALL_MONTHS;
    // Tháng cụ thể vẫn đi đường listExpenses(month) như cũ; "Tất cả các tháng"
    // dùng getAllExpenses(). Alert ngân sách khi xem tất cả tính cho tháng hiện
    // tại (monthlyUsage tự lọc theo budget.month).
    const [expenses, budget] = await Promise.all([
      showAllMonths ? Promise.resolve(allExpenses) : listExpenses(monthFilter),
      getBudget(showAllMonths ? thisMonth : monthFilter),
    ]);
    return {
      expenses,
      months,
      usage: budget ? monthlyUsage(expenses, budget) : null,
    };
  }, [monthFilter, thisMonth]);
  const expenses = data?.expenses;

  const monthOptions = useMemo(() => {
    const months = new Set(data?.months ?? [thisMonth]);
    months.add(thisMonth);
    if (monthFilter !== ALL_MONTHS) months.add(monthFilter);
    return Array.from(months).sort().reverse();
  }, [data?.months, monthFilter, thisMonth]);

  const normalizedQuery = normalizeDescriptionKey(query);
  const filteredExpenses = useMemo(() => {
    if (expenses === undefined) return [];
    return expenses.filter((expense) => {
      if (
        categoryFilter !== ALL_CATEGORIES &&
        expense.category !== categoryFilter
      ) {
        return false;
      }
      if (
        normalizedQuery !== "" &&
        !normalizeDescriptionKey(expense.description).includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [expenses, categoryFilter, normalizedQuery]);

  const busy = submitting || deleting;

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
    // Chế độ thêm mặc định để trống nhóm = tự động phân loại như cũ.
    setCategory("");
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
    setToastMessage(null);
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
    setToastMessage(null);
    setErrorMessage(null);
  }

  function requestDelete(expense: Expense) {
    if (submitting || deleting) return;
    if (formMode) {
      closeForm();
    }
    setDeleteTarget(expense);
    setToastMessage(null);
    setErrorMessage(null);
  }

  function handleMonthFilterChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    // Chỉ nhận "Tất cả các tháng" hoặc tháng đúng dạng YYYY-MM.
    if (value !== ALL_MONTHS && !MONTH_PATTERN.test(value)) return;
    setMonthFilter(value);
    setDeleteTarget(null);
    setJustSavedId(null);
  }

  function handleSearchChange(value: string) {
    setQuery(value);
    setJustSavedId(null);
  }

  function handleCategoryFilterChange(value: Category | typeof ALL_CATEGORIES) {
    setCategoryFilter(value);
    setJustSavedId(null);
  }

  function resetFilters() {
    setQuery("");
    setCategoryFilter(ALL_CATEGORIES);
    setJustSavedId(null);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formMode || submitting) return;

    setErrorMessage(null);
    setToastMessage(null);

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
        let saved: Expense = await addExpense(parsed.data);
        if (category !== "") {
          // Người dùng chọn nhóm ngay khi thêm: ghi nhận như một lần sửa nhóm
          // qua đúng recategorizeExpense (nguồn "user" + lưu correction).
          saved = await recategorizeExpense(saved.id, category);
        }
        setToastMessage("Đã lưu khoản chi");
        setJustSavedId(saved.id);
        setMonthFilter(saved.date.slice(0, 7));
        closeForm();
      } else {
        const original = formMode.expense;
        let saved: Expense;
        if (category !== "" && category !== original.category) {
          // Người dùng sửa tay nhóm: cập nhật các trường trước (mô tả mới có
          // thể được phân loại lại), rồi ghi đè nhóm đã chọn + lưu correction.
          await updateExpenseFields(original.id, parsed.data);
          saved = await recategorizeExpense(original.id, category);
        } else {
          saved = await updateExpenseFields(original.id, parsed.data);
        }
        setToastMessage(
          `Đã cập nhật khoản chi — phân loại: ${saved.category} (${SOURCE_LABELS[saved.source]})`,
        );
        setJustSavedId(null);
        setMonthFilter(saved.date.slice(0, 7));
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
    setToastMessage(null);
    try {
      await deleteExpense(target.id);
      setDeleteTarget(null);
      setJustSavedId(null);
      setToastMessage(`Đã xoá khoản chi "${target.description}".`);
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
    <>
      <Toast kind="success" message={toastMessage} onClose={dismissToast} />
      <section
        className="gap-gutter-lg mx-auto flex max-w-5xl flex-col"
        aria-label="Khoản chi"
      >
        <header className="gap-gutter-md flex flex-wrap items-end justify-between">
          <div className="gap-gutter-xs flex flex-col">
            <Display accent="chi">Khoản</Display>
            <Body size="lg" tone="muted">
              Theo dõi và quản lý các khoản chi tiêu hằng ngày
            </Body>
          </div>
          <Button
            variant="with-icon"
            onClick={openAddForm}
            disabled={busy}
            aria-haspopup="dialog"
          >
            Thêm khoản chi
          </Button>
        </header>

        <div className="border-outline-variant bg-surface-container-lowest p-gutter-md gap-gutter-sm shadow-elevation-2 flex flex-col rounded-2xl border sm:flex-row sm:flex-wrap sm:items-center">
          <label className="relative flex min-w-0 flex-1 items-center sm:min-w-56">
            <span className="sr-only">Tìm kiếm khoản chi</span>
            <Search
              className="text-on-surface-variant left-gutter-md pointer-events-none absolute size-5 shrink-0"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Tìm kiếm khoản chi"
              aria-label="Tìm kiếm khoản chi"
              className="text-body-md text-on-surface border-outline-variant bg-surface-container-lowest py-gutter-sm placeholder:text-on-surface-variant focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border pr-gutter-md pl-11 font-normal transition-colors focus:ring-2 focus:outline-none"
            />
          </label>
          <label className="flex w-full items-center sm:w-auto">
            <span className="sr-only">Lọc theo tháng</span>
            <select
              value={monthFilter}
              onChange={handleMonthFilterChange}
              aria-label="Lọc theo tháng"
              className={SELECT_CLASSES}
            >
              <option value={ALL_MONTHS}>Tất cả các tháng</option>
              {monthOptions.map((month) => (
                <option key={month} value={month}>
                  Tháng {formatMonthLabel(month)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex w-full items-center sm:w-auto">
            <span className="sr-only">Lọc theo nhóm</span>
            <select
              value={categoryFilter}
              onChange={(event) =>
                handleCategoryFilterChange(
                  event.target.value as Category | typeof ALL_CATEGORIES,
                )
              }
              aria-label="Lọc theo nhóm"
              className={SELECT_CLASSES}
            >
              <option value={ALL_CATEGORIES}>Tất cả nhóm</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <MonthlyBudgetAlert usage={data?.usage ?? null} />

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
            errorMessage={errorMessage}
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
            errorMessage={errorMessage}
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
          <ExpenseEmptyState
            title="Chưa có khoản chi nào"
            description="Bắt đầu ghi lại các khoản chi hằng ngày để theo dõi ngân sách dễ dàng hơn."
            action={
              <Button
                variant="primary"
                iconLeft={Plus}
                onClick={openAddForm}
                disabled={busy}
              >
                Thêm khoản chi đầu tiên
              </Button>
            }
          />
        ) : filteredExpenses.length === 0 ? (
          <ExpenseEmptyState
            title="Không tìm thấy khoản chi phù hợp"
            description="Thử điều chỉnh từ khoá, nhóm hoặc xoá bộ lọc để xem lại toàn bộ khoản chi."
            action={
              <Button variant="secondary" onClick={resetFilters}>
                Xoá bộ lọc
              </Button>
            }
          />
        ) : (
          <section
            aria-label="Danh sách khoản chi"
            className="gap-gutter-sm flex flex-col"
          >
            {filteredExpenses.map((expense) => (
              <ExpenseRow
                key={expense.id}
                description={expense.description}
                category={expense.category}
                date={formatDateLabel(expense.date)}
                amount={formatVnd(expense.amount)}
                icon={CATEGORY_ICONS[expense.category]}
                badges={
                  <ExpenseBadges
                    expense={expense}
                    isJustSaved={expense.id === justSavedId}
                  />
                }
                onEdit={() => openEditForm(expense)}
                onDelete={() => requestDelete(expense)}
              />
            ))}
          </section>
        )}
      </section>
    </>
  );
}
