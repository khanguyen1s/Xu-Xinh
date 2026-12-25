import { useOutletContext } from "react-router";
import {
  allocateBudget,
  budgetFieldGroups,
  type BudgetFieldGroup,
  methodNames,
  type Method,
} from "../services/budgetPlans.ts";
import { MonthlyBudgetAlert } from "../components/MonthlyBudgetAlert.tsx";
import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { Pencil, PiggyBank, Trash2, Wallet, X } from "lucide-react";
import {
  Body,
  BudgetRow,
  Button,
  Card,
  Display,
  IconButton,
  InputField,
  Label,
  Title,
} from "../components/ui/index.ts";
import { budgetSchema } from "../schema/budget.ts";
import {
  usageFromTotals,
  categoryStatusFromTotals,
  getBudgetStatus,
  savingSuggestion,
} from "../services/budgetService.ts";
import {
  deleteBudget,
  getBudgetWithExpenses,
  selectFixedExpenses,
  saveBudget,
} from "../services/budgetStorage.ts";

import { TASTE_PROFILES } from "../services/tasteService.ts";
import {
  CATEGORIES,
  getCategoryGroup,
  type CategoryGroup,
  type Budget,
  type Category,
  type Expense,
  type SpendingType,
} from "../utils/db.ts";
import { sumByCategory } from "../services/forecastService.ts";
import { CATEGORY_ICONS } from "../components/ui/categoryIcons.ts";
import {
  currentMonth,
  formatAmount,
  formatMonthLabel,
  formatVnd,
} from "../utils/format.ts";

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const INTEGER_PATTERN = /^-?\d+$/;

const PANEL_CLASSES =
  "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm";

const MONTH_INPUT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-[44px] rounded-lg border font-normal tabular-nums transition-colors focus:ring-2 focus:outline-none";

type FieldErrors = Partial<Record<"total" | Category, string>>;

interface ParsedAmountField {
  value: number | null;
  error?: string;
}

function emptyLimitInputs(): Record<Category, string> {
  const inputs = {} as Record<Category, string>;
  for (const category of CATEGORIES) {
    inputs[category] = "";
  }
  return inputs;
}

// Chuỗi rỗng = bỏ trống (không đặt hạn mức cho nhóm). Chuỗi khác chuyển sang
// số nguyên để budgetSchema kiểm tra tiếp (số âm...); chuỗi không phải số
// nguyên báo cùng câu với nonNegativeAmountSchema để tránh thông báo mặc định
// tiếng Anh của zod.
function parseOptionalAmount(raw: string): ParsedAmountField {
  const trimmed = raw
    .trim()
    .replace(/^([0-9]{1,3})(?:\.[0-9]{3})+$/, (value) =>
      value.replaceAll(".", ""),
    );
  if (trimmed === "") return { value: null };
  if (!INTEGER_PATTERN.test(trimmed)) {
    return { value: null, error: "Số tiền phải là số nguyên (đơn vị đồng)" };
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    return { value: null, error: "Số tiền phải là số nguyên (đơn vị đồng)" };
  }
  return { value };
}

const BUCKET_COLORS = [
  "#f45370",
  "#ff8b49",
  "#159477",
  "#6882ce",
  "#9564bd",
  "#bf7735",
];

const MANUAL_COLORS: Record<CategoryGroup, string> = {
  "Thiết yếu": BUCKET_COLORS[0],
  "Học tập": BUCKET_COLORS[3],
  "Linh hoạt": BUCKET_COLORS[1],
  "Nợ & Tích lũy": BUCKET_COLORS[2],
};

type BudgetPlan = ReturnType<typeof allocateBudget>;

function PlanPreview({
  method,
  total,
  buckets = allocateBudget(method, total).buckets,
}: {
  method: Method;
  total: number;
  buckets?: BudgetPlan["buckets"];
}) {
  return (
    <section
      aria-label="Phân bổ theo mẫu"
      className="bg-surface-container-low flex flex-col gap-4 rounded-2xl p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{methodNames[method]}</strong>
        <span className="tabular-nums">
          {total ? formatVnd(total) : "Nhập tổng ngân sách để xem số tiền"}
        </span>
      </div>
      <div className="flex h-3 overflow-hidden rounded-full" aria-hidden="true">
        {buckets.map((b, i) => (
          <span
            key={b.label}
            style={{
              width: b.percent + "%",
              backgroundColor: BUCKET_COLORS[i],
            }}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {buckets.map((b, i) => (
          <div key={b.label} className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-sm">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: BUCKET_COLORS[i] }}
              />
              {b.label} · {b.percent}%
            </div>
            <strong className="pl-4 tabular-nums">
              {total ? formatVnd(b.amount) : "—"}
            </strong>
          </div>
        ))}
      </div>
      <p className="text-on-surface-variant text-sm">
        {method === "jars"
          ? "Tiết kiệm dài hạn và đầu tư được theo dõi chung trong Tiết kiệm & Đầu tư. Khoản cho đi thuộc nhóm Khác."
          : "Mặc định dành 20% cho Tiết kiệm & Đầu tư. Bạn có thể chuyển một phần sang Thanh toán nợ / Trả sau khi tự chia."}
      </p>
    </section>
  );
}

// Hai ô mỗi hàng. Nếu số ô lẻ, xếp ba ô cuối cùng một hàng khi đủ rộng.
function limitFieldLayout(count: number, index: number) {
  const base = "min-w-0 grow basis-full @md/fields:basis-2/5";
  return count % 2 === 1 && index >= count - 3
    ? base + " @2xl/fields:basis-3/10"
    : base;
}

function LimitGroup({
  group,
  plan,
  children,
}: {
  group: BudgetFieldGroup;
  plan: BudgetPlan | null;
  children: ReactNode;
}) {
  const { label, bucketIndexes, categories } = group;
  const colors = plan
    ? bucketIndexes.map((i) => BUCKET_COLORS[i])
    : [MANUAL_COLORS[getCategoryGroup(categories[0])]];
  if (!colors.length) colors.push("#a69d98");
  const color = colors[0];
  const buckets = plan ? bucketIndexes.map((i) => plan.buckets[i]) : [];
  const percent = buckets.reduce((sum, b) => sum + b.percent, 0);
  const total = buckets.reduce((sum, b) => sum + b.amount, 0);

  // Hai lọ tích lũy có chung một ô nên viền chuyển giữa hai màu của chúng.
  const frame =
    colors.length > 1
      ? {
          borderColor: "transparent",
          background: `linear-gradient(#fffffff2, #fffffff2) padding-box, linear-gradient(110deg, ${colors.join(", ")}) border-box`,
        }
      : { borderColor: color, backgroundColor: color + "0d" };

  return (
    <div
      role="group"
      aria-label={label}
      className={`@container/fields min-w-0 flex-1 rounded-lg border p-3 sm:p-4 ${plan && categories.length === 1 ? "basis-64" : "basis-full"}`}
      style={frame}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-body-md">
        <div className="flex items-center gap-2 font-semibold">
          <span aria-hidden="true" className="flex shrink-0 -space-x-0.5">
            {colors.map((value) => (
              <span
                key={value}
                className="size-2.5 rounded-full ring-1 ring-white"
                style={{ backgroundColor: value }}
              />
            ))}
          </span>
          <span>
            {label}
            {percent > 0 && ` · ${percent}%`}
          </span>
        </div>
        {percent > 0 && (
          <strong className="font-semibold tabular-nums">
            {total ? formatVnd(total) : "—"}
          </strong>
        )}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-2.5">{children}</div>
    </div>
  );
}

interface BudgetOverviewProps {
  budget: Budget;
  expenses: Expense[];
  fixedExpenses: Expense[];
  tasteType: SpendingType;
}

function BudgetOverview({
  budget,
  expenses,
  fixedExpenses,
  tasteType,
}: BudgetOverviewProps) {
  const monthLabel = formatMonthLabel(budget.month);
  const totals = sumByCategory(expenses, budget.month, "budget");
  const usage = usageFromTotals(totals, budget);
  const spentTotal = usage.used;
  const totalStatus = getBudgetStatus(spentTotal, budget.total, tasteType);
  const spentPercent =
    totalStatus.spentPercent === null
      ? null
      : Math.round(totalStatus.spentPercent);
  const remaining = budget.total - spentTotal;
  const spentSummary = `Đã dùng ${formatVnd(spentTotal)}${
    spentPercent !== null ? ` (${spentPercent}%)` : ""
  }`;

  const suggestion = savingSuggestion(budget.total, tasteType);
  const tasteLabel = TASTE_PROFILES[tasteType].label;

  const categoryStatuses = categoryStatusFromTotals(
    totals,
    budget,
    tasteType,
  ).filter((item) => item.limit !== null);

  const allocatedTotal = Object.values(budget.categoryLimits).reduce<number>(
    (sum, limit) => sum + (limit ?? 0),
    0,
  );
  const unallocated = budget.total - allocatedTotal;

  return (
    <>
      <div className="gap-gutter-lg grid grid-cols-1 lg:grid-cols-3">
        <Card
          variant="featured-orange"
          className="lg:col-span-2"
          title={`Tổng ngân sách tháng ${monthLabel}`}
          value={formatVnd(budget.total)}
          description={
            remaining >= 0
              ? `${spentSummary} • Còn lại ${formatVnd(remaining)}`
              : `${spentSummary} • Vượt ${formatVnd(-remaining)}`
          }
          icon={Wallet}
        />
        <Card
          variant="elevated"
          badge={null}
          title="Chưa phân bổ"
          description="Phần ngân sách chưa chia vào nhóm nào"
          value={formatVnd(unallocated)}
          valueTone={unallocated < 0 ? "error" : "default"}
        />
      </div>

      <MonthlyBudgetAlert usage={usage} />
      <BudgetRow
        title={
          usage.savings
            ? "Ngân sách đã dùng (gồm tiết kiệm & đầu tư)"
            : "Tiến độ chi tiêu tháng"
        }
        status={totalStatus.status}
        label={totalStatus.label}
        spentText={formatVnd(spentTotal)}
        limitText={formatVnd(budget.total)}
        percent={spentPercent ?? undefined}
        icon={Wallet}
      />

      {budget.method ? (
        <PlanPreview method={budget.method} total={budget.total} />
      ) : (
        <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex items-center rounded-xl">
          <PiggyBank
            className="text-primary size-5 shrink-0"
            aria-hidden="true"
          />
          <Label size="lg" tone="default" className="font-normal">
            Gợi ý trích tiết kiệm: {formatVnd(suggestion.amount)} (
            {suggestion.ratePercent}% theo khẩu vị {tasteLabel})
          </Label>
        </div>
      )}
      <section aria-label="Ngân sách theo nhóm" className={PANEL_CLASSES}>
        <header className="gap-gutter-xs flex flex-col">
          <Title as="h2" size="lg">
            Ngân sách theo nhóm
          </Title>
          <Body>
            {categoryStatuses.length} nhóm có hạn mức trong tháng {monthLabel}
          </Body>
        </header>

        {categoryStatuses.length === 0 ? (
          <Body>
            Chưa đặt hạn mức cho nhóm nào. Chọn Sửa ngân sách để chia hạn mức
            theo từng nhóm.
          </Body>
        ) : (
          <div className="gap-gutter-md grid grid-cols-1 md:grid-cols-2">
            {categoryStatuses.map((item) => (
              <BudgetRow
                key={item.category}
                title={item.category}
                status={item.status.status}
                label={item.status.label}
                spentText={formatVnd(item.spent)}
                limitText={item.limit === null ? null : formatVnd(item.limit)}
                percent={
                  item.status.spentPercent === null
                    ? undefined
                    : Math.round(item.status.spentPercent)
                }
                icon={CATEGORY_ICONS[item.category]}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-label="Khoản cố định trong tháng" className={PANEL_CLASSES}>
        <header className="gap-gutter-xs flex flex-col">
          <Title as="h2" size="lg">
            Khoản cố định trong tháng
          </Title>
          <Body>
            Các khoản lặp lại hằng tháng như tiền trọ, gói mạng, học phí.
          </Body>
        </header>

        {fixedExpenses.length === 0 ? (
          <Body>Chưa có khoản cố định nào trong tháng</Body>
        ) : (
          <ul className="gap-gutter-sm flex flex-col">
            {fixedExpenses.map((expense) => (
              <li
                key={expense.id}
                className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex items-center justify-between rounded-xl"
              >
                <span className="text-body-md text-on-surface font-normal">
                  {expense.description}
                </span>
                <span className="text-body-md text-on-surface shrink-0 font-medium tabular-nums">
                  {formatVnd(expense.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function BudgetPage() {
  const [month, setMonth] = useState<string>(() => currentMonth());
  const tasteType = useOutletContext<SpendingType>();

  const [formOpen, setFormOpen] = useState(false);
  const [totalInput, setTotalInput] = useState("");
  const [method, setMethod] = useState<Method | null>(null);
  const [manualInputs, setLimitInputs] = useState<Record<Category, string>>(
    () => emptyLimitInputs(),
  );
  const amount = Math.max(0, parseOptionalAmount(totalInput).value ?? 0);
  const limitInputs = { ...manualInputs };
  const plan = method ? allocateBudget(method, amount) : null;
  if (plan) {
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
    const { budget, expenses } = await getBudgetWithExpenses(month);
    return { budget, expenses, fixedExpenses: selectFixedExpenses(expenses) };
  }, [month]);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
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
        <section
          role="alertdialog"
          aria-labelledby="delete-budget-title"
          aria-describedby="delete-budget-description"
          className={PANEL_CLASSES}
        >
          <header className="gap-gutter-sm flex items-center">
            <span
              className="bg-error-container text-on-error-container inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <Trash2 className="size-5 shrink-0" />
            </span>
            <Title as="h2" size="lg" id="delete-budget-title">
              Xoá ngân sách tháng {formatMonthLabel(month)}?
            </Title>
          </header>
          <Body id="delete-budget-description">
            Toàn bộ hạn mức ngân sách của tháng này sẽ bị xoá và không thể hoàn
            tác.
          </Body>
          <footer className="gap-gutter-sm flex items-center justify-end">
            <Button
              variant="secondary"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
            >
              Huỷ
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleting}
            >
              {deleting ? "Đang xoá..." : "Xoá"}
            </Button>
          </footer>
        </section>
      )}

      {formOpen && (
        <section
          id="budget-form-panel"
          aria-labelledby="budget-form-title"
          className={PANEL_CLASSES}
        >
          <header className="gap-gutter-sm flex items-center justify-between">
            <Title as="h2" size="lg" id="budget-form-title">
              {budget ? "Sửa ngân sách" : "Đặt ngân sách"}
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
              label="Hạn mức tổng tháng"
              variant="amount"
              type="text"
              inputMode="numeric"
              value={totalInput}
              onChange={(event) => {
                setTotalInput(event.target.value);
                clearFieldError("total");
              }}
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
                    onClick={() => {
                      setMethod(option);
                      setFieldErrors({});
                    }}
                    className={`min-h-12 cursor-pointer rounded-xl border px-1 py-3 text-sm font-medium transition-colors sm:text-base ${method === option ? "border-primary bg-primary-soft text-on-primary-soft" : "border-outline-variant hover:bg-surface-container-low"}`}
                  >
                    {option ? methodNames[option] : "Tự chia"}
                  </button>
                ))}
              </div>
              {method && plan && (
                <>
                  <PlanPreview
                    method={method}
                    total={amount}
                    buckets={plan.buckets}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-on-surface-variant text-sm">
                      Hạn mức từng nhóm bên dưới là gợi ý. Mẫu chỉ áp dụng khi
                      lưu.
                    </p>
                    <button
                      type="button"
                      className="text-primary cursor-pointer font-medium underline underline-offset-4 disabled:opacity-50"
                      disabled={!amount || submitting}
                      onClick={() => {
                        setLimitInputs(limitInputs);
                        setMethod(null);
                        setFieldErrors({});
                      }}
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
              <div className="mt-1 flex flex-wrap gap-3">
                {budgetFieldGroups(method).map((group) => (
                  <LimitGroup group={group} plan={plan} key={group.label}>
                    {group.categories.map((category, index) => (
                      <InputField
                        key={category}
                        label={category}
                        type="text"
                        inputMode="numeric"
                        readOnly={!!method}
                        value={
                          method && limitInputs[category]
                            ? formatAmount(Number(limitInputs[category]))
                            : limitInputs[category]
                        }
                        onChange={(event) => {
                          const value = event.target.value;
                          setLimitInputs((prev) => ({
                            ...prev,
                            [category]: value,
                          }));
                          clearFieldError(category);
                        }}
                        placeholder={method ? "Chưa phân bổ" : "Không bắt buộc"}
                        hint={null}
                        error={fieldErrors[category] ?? null}
                        disabled={submitting}
                        autoComplete="off"
                        className="tabular-nums"
                        containerClassName={limitFieldLayout(
                          group.categories.length,
                          index,
                        )}
                      />
                    ))}
                  </LimitGroup>
                ))}
              </div>
            </div>

            <footer className="gap-gutter-sm border-outline-variant pt-gutter-md flex flex-wrap items-center justify-end border-t">
              <Button
                variant="secondary"
                onClick={closeForm}
                disabled={submitting}
              >
                Huỷ
              </Button>
              <Button type="submit" disabled={submitting} showArrow>
                {submitting ? "Đang lưu..." : "Lưu ngân sách"}
              </Button>
            </footer>
          </form>
        </section>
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
