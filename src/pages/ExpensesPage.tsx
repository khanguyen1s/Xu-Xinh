import { getBudget } from "../services/budgetStorage.ts";
import { monthlyUsage } from "../services/budgetService.ts";
import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  CreditCard,
  GraduationCap,
  HeartPulse,
  House,
  ListChecks,
  Motorbike,
  NotebookPen,
  PartyPopper,
  PiggyBank,
  RefreshCw,
  Shapes,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Trash2,
  Utensils,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Body,
  Button,
  Card,
  Display,
  ExpenseRow,
  IconButton,
  InputField,
  Title,
  Toggle,
  cn,
} from "../components/ui/index.ts";
import { expenseInputSchema } from "../schema/expense.ts";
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

type FormMode = { kind: "add" } | { kind: "edit"; expense: Expense };

type FieldKey = "description" | "amount" | "date";
type FieldErrors = Partial<Record<FieldKey, string>>;

const SOURCE_LABELS: Record<ExpenseSource, string> = {
  ai: "AI",
  rule: "quy tắc từ khóa",
  user: "nhóm bạn đã sửa trước đó",
};

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  "Nhà ở & Tiện ích": House,
  "Ăn uống & Nhu yếu phẩm": Utensils,
  "Di chuyển": Motorbike,
  "Sức khỏe": HeartPulse,
  "Học tập": GraduationCap,
  "Giải trí & Giao lưu": PartyPopper,
  "Gói đăng ký & Dịch vụ số": Smartphone,
  "Mua sắm & Phát sinh": ShoppingBag,
  Khác: Shapes,
  "Thanh toán nợ / Trả sau": CreditCard,
  "Tiết kiệm & Đầu tư": PiggyBank,
};

const BADGE_BASE =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

const SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-[44px] w-full rounded-lg border font-normal transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// Ngày hôm nay theo lịch địa phương, dạng YYYY-MM-DD (không dùng toISOString vì
// đó là ngày UTC, có thể lệch sang hôm trước/hôm sau ở Việt Nam).
function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function currentMonth(): string {
  return todayIso().slice(0, 7);
}

function formatAmount(amount: number): string {
  return `${amount.toLocaleString("vi-VN")}đ`;
}

function formatDateLabel(date: string): string {
  const parts = date.split("-");
  if (parts.length !== 3) return date;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// Badge dựng từ chính dữ liệu khoản chi: isFixed và source là hai trục độc lập
// (một khoản vừa cố định vừa do AI phân loại sẽ có cả hai badge).
function ExpenseBadges({ expense }: { expense: Expense }) {
  return (
    <>
      {expense.isFixed && (
        <span
          className={cn(BADGE_BASE, "bg-primary-soft text-on-primary-soft")}
        >
          <RefreshCw className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Cố định</span>
        </span>
      )}
      {expense.source === "ai" && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-surface-container-low text-on-surface-variant",
          )}
        >
          <Sparkles className="size-[14px] shrink-0" aria-hidden="true" />
          <span>AI</span>
        </span>
      )}
      {expense.source === "rule" && (
        <span
          className={cn(
            BADGE_BASE,
            "bg-warning-container text-on-warning-container",
          )}
        >
          <ListChecks className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Quy tắc</span>
        </span>
      )}
      {expense.source === "user" && (
        <span
          className={cn(BADGE_BASE, "bg-surface-container text-on-surface")}
        >
          <NotebookPen className="size-[14px] shrink-0" aria-hidden="true" />
          <span>Bạn sửa</span>
        </span>
      )}
    </>
  );
}

export default function ExpensesPage() {
  const [month, setMonth] = useState<string>(() => currentMonth());
  const [formMode, setFormMode] = useState<FormMode | null>(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => todayIso());
  const [isFixed, setIsFixed] = useState(false);
  const [category, setCategory] = useState<Category>(CATEGORIES[0]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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

  function clearFieldError(key: FieldKey) {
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
      const nextErrors: FieldErrors = {};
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
              className="text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-[44px] rounded-lg border font-normal tabular-nums transition-colors focus:ring-2 focus:outline-none"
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
              onClick={closeForm}
              disabled={submitting}
            />
          </header>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="gap-gutter-md flex flex-col"
          >
            <InputField
              label="Mô tả"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearFieldError("description");
              }}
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
                onChange={(event) => {
                  // Chỉ giữ chữ số để người dùng gõ "45.000" hay "45,000" đều
                  // thành 45000 (expenseInputSchema coerce chuỗi số nguyên).
                  setAmount(event.target.value.replace(/\D/g, ""));
                  clearFieldError("amount");
                }}
                placeholder="Ví dụ: 35000"
                hint={null}
                error={fieldErrors.amount ?? null}
                disabled={submitting}
              />
              <InputField
                label="Ngày"
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  clearFieldError("date");
                }}
                hint={null}
                error={fieldErrors.date ?? null}
                disabled={submitting}
                className="tabular-nums"
              />
            </div>

            {formMode.kind === "edit" && (
              <label className="gap-gutter-xs flex flex-col">
                <span className="text-label-md text-on-surface font-medium">
                  Nhóm (sửa nếu phân loại sai)
                </span>
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as Category)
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
                onChange={(checked) => setIsFixed(checked)}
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
              <Button
                variant="secondary"
                onClick={closeForm}
                disabled={submitting}
              >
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
      )}

      {deleteTarget && (
        <section
          role="alertdialog"
          aria-labelledby="delete-expense-title"
          aria-describedby="delete-expense-description"
          className="gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
        >
          <header className="gap-gutter-sm flex items-center">
            <span
              className="bg-error-container text-on-error-container inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <Trash2 className="size-5 shrink-0" />
            </span>
            <Title as="h2" size="lg" id="delete-expense-title">
              Xoá khoản chi này?
            </Title>
          </header>
          <Body id="delete-expense-description">
            Khoản chi sẽ bị xoá khỏi danh sách và không thể hoàn tác.
          </Body>
          <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex flex-wrap items-center justify-between rounded-xl">
            <div className="flex min-w-0 flex-col">
              <span className="text-title-md text-on-surface font-medium">
                {deleteTarget.description}
              </span>
              <span className="text-body-md text-on-surface-variant font-normal">
                {deleteTarget.category} • {formatDateLabel(deleteTarget.date)}
              </span>
            </div>
            <span className="text-title-lg text-on-surface font-medium tabular-nums">
              {formatAmount(deleteTarget.amount)}
            </span>
          </div>
          <footer className="gap-gutter-sm flex items-center justify-end">
            <Button
              variant="secondary"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Huỷ
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting ? "Đang xoá..." : "Xoá khoản chi"}
            </Button>
          </footer>
        </section>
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
              amount={formatAmount(expense.amount)}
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
