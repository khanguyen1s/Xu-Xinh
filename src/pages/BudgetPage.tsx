import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { BellRing, ChartPie, Wallet } from "lucide-react";
import { BudgetFormPanel } from "../components/budget/BudgetFormPanel.tsx";
import { BudgetOverview } from "../components/budget/BudgetOverview.tsx";
import { DeleteBudgetDialog } from "../components/budget/DeleteBudgetDialog.tsx";
import {
  MONTH_SELECT_CLASSES,
  TOTAL_BUDGET_ERROR,
  buildMonthOptions,
  emptyLimitInputs,
  groupOverTotalMessage,
  parseOptionalAmount,
  sumCategoryLimits,
  type FieldErrors,
} from "../components/budget/budgetHelpers.ts";
import {
  Body,
  Button,
  Display,
  MascotXu,
  Title,
  Toast,
} from "../components/ui/index.ts";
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

const EMPTY_FEATURES = [
  {
    icon: Wallet,
    title: "Đặt tổng ngân sách",
    description: "Ấn định hạn mức chi tiêu cho cả tháng.",
  },
  {
    icon: ChartPie,
    title: "Chia theo nhóm",
    description: "Chia hạn mức cho 11 nhóm chi tiêu hoặc theo mẫu có sẵn.",
  },
  {
    icon: BellRing,
    title: "Nhận cảnh báo",
    description: "Cảnh báo khi chi tiêu vượt ngân sách tháng.",
  },
] as const;

function BudgetEmptyState({
  onStart,
  disabled,
}: {
  onStart: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="gap-gutter-lg flex flex-col">
      <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col items-center rounded-2xl border text-center">
        <MascotXu variant="ngu" className="size-28" />
        <div className="gap-gutter-xs flex flex-col items-center">
          <Title as="h2" size="lg">
            Chưa thiết lập ngân sách
          </Title>
          <Body className="text-center">
            Đặt hạn mức tổng cho tháng này và chia theo từng nhóm chi tiêu để
            Xu Xinh theo dõi giúp bạn.
          </Body>
        </div>
        <Button variant="primary" onClick={onStart} disabled={disabled}>
          Đặt ngân sách
        </Button>
      </div>
      <div className="gap-gutter-md grid grid-cols-1 sm:grid-cols-3">
        {EMPTY_FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="border-outline-variant bg-surface-container-lowest p-gutter-md gap-gutter-sm shadow-elevation-2 flex items-start rounded-2xl border"
          >
            <span
              className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <Icon className="size-5 shrink-0" />
            </span>
            <div className="gap-gutter-xs flex flex-col">
              <span className="text-title-md text-on-surface font-medium">
                {title}
              </span>
              <span className="text-body-md text-on-surface-variant font-normal">
                {description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BudgetPage() {
  const [thisMonth] = useState(() => currentMonth());
  const [month, setMonth] = useState<string>(thisMonth);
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
  const [groupTotalError, setGroupTotalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const data = useLiveQuery(async () => {
    const [budget, allExpenses, allBudgets, fixedExpenses] = await Promise.all(
      [
        getBudget(month),
        db.expenses.toArray(),
        db.budgets.toArray(),
        listFixedExpenses(month),
      ],
    );
    return {
      month,
      budget,
      expenses: allExpenses.filter((expense) =>
        expense.date.startsWith(month),
      ),
      budgets: allBudgets,
      budgetMonths: allBudgets.map((item) => item.month),
      expenseMonths: Array.from(
        new Set(allExpenses.map((expense) => expense.date.slice(0, 7))),
      ),
      fixedExpenses,
    };
  }, [month]);

  // Chỉ dùng kết quả của đúng tháng đang chọn để không hiển thị nhầm dữ liệu
  // tháng cũ trong lúc live query đang tải tháng mới.
  const dataForMonth = data && data.month === month ? data : undefined;
  const budget = dataForMonth?.budget ?? null;

  const monthOptions = buildMonthOptions(
    data?.budgetMonths ?? [],
    data?.expenseMonths ?? [],
    thisMonth,
    month,
  );
  // Giữ đúng tiêu đề "Sửa ngân sách" ngay khi đổi tháng trong modal, kể cả
  // lúc live query của tháng mới chưa trả về.
  const hasExistingBudget =
    data?.budgets.some((item) => item.month === month) ?? Boolean(budget);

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
    setGroupTotalError(null);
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
    setGroupTotalError(null);
    setConfirmDelete(false);
    setToastMessage(null);
    setErrorMessage(null);
    setFormOpen(true);
  }

  function requestDelete() {
    if (submitting || deleting) return;
    resetFormFields();
    setConfirmDelete(true);
    setToastMessage(null);
    setErrorMessage(null);
  }

  function handleMonthChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    // Bỏ qua giá trị rỗng/không đủ dạng để luôn lọc theo một tháng hợp lệ.
    if (!MONTH_PATTERN.test(value)) return;
    setMonth(value);
    setFormOpen(false);
    setFieldErrors({});
    setGroupTotalError(null);
    setConfirmDelete(false);
    setToastMessage(null);
    setErrorMessage(null);
  }

  // Đổi tháng ngay trong modal: đồng bộ month state của trang và nạp lại biểu
  // mẫu theo ngân sách (nếu có) của tháng vừa chọn.
  function handleFormMonthChange(value: string) {
    if (!MONTH_PATTERN.test(value) || submitting) return;
    const target = data?.budgets.find((item) => item.month === value) ?? null;
    setMonth(value);
    setMethod(target?.method ?? null);
    if (target) {
      setTotalInput(String(target.total));
      const nextLimits = emptyLimitInputs();
      for (const category of CATEGORIES) {
        const limit = target.categoryLimits[category];
        if (limit !== undefined) nextLimits[category] = String(limit);
      }
      setLimitInputs(nextLimits);
    } else {
      setTotalInput("");
      setLimitInputs(emptyLimitInputs());
    }
    setFieldErrors({});
    setGroupTotalError(null);
    setErrorMessage(null);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setErrorMessage(null);
    setToastMessage(null);

    const nextErrors: FieldErrors = {};
    const totalField = parseOptionalAmount(totalInput);
    const totalValue = totalField.value;
    if (totalField.error !== undefined) {
      nextErrors.total = totalField.error;
    } else if (totalValue === null || totalValue <= 0) {
      nextErrors.total = TOTAL_BUDGET_ERROR;
    }
    const categoryLimits: Partial<Record<Category, number>> = {};
    for (const category of CATEGORIES) {
      const field = parseOptionalAmount(limitInputs[category]);
      if (field.error !== undefined) {
        nextErrors[category] = field.error;
      } else if (field.value !== null) {
        categoryLimits[category] = field.value;
      }
    }

    if (Object.keys(nextErrors).length > 0 || totalValue === null) {
      setFieldErrors(nextErrors);
      setGroupTotalError(null);
      return;
    }

    const parsed = budgetSchema.safeParse({
      month,
      total: totalValue,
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
      setGroupTotalError(null);
      return;
    }

    const groupTotal = sumCategoryLimits(parsed.data.categoryLimits);
    if (groupTotal > parsed.data.total) {
      setFieldErrors({});
      setGroupTotalError(groupOverTotalMessage(groupTotal));
      return;
    }

    setFieldErrors({});
    setGroupTotalError(null);
    setSubmitting(true);
    const savedMonth = month;
    try {
      await saveBudget(parsed.data);
      resetFormFields();
      setToastMessage(`Đã lưu ngân sách tháng ${formatMonthLabel(savedMonth)}.`);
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
    setToastMessage(null);
    try {
      await deleteBudget(month);
      setConfirmDelete(false);
      setToastMessage(`Đã xoá ngân sách tháng ${formatMonthLabel(month)}.`);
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
    <>
      <Toast kind="success" message={toastMessage} onClose={dismissToast} />
      <section
        className="gap-gutter-lg mx-auto flex max-w-5xl flex-col"
        aria-label="Ngân sách"
      >
        <header className="gap-gutter-md flex flex-wrap items-end justify-between">
          <div className="gap-gutter-xs flex flex-col">
            <Display accent="sách">Ngân</Display>
            <Body size="lg" tone="muted">
              Quản lý hạn mức chi tiêu hàng tháng
            </Body>
          </div>
          <label className="flex w-full items-center sm:w-auto">
            <span className="sr-only">Chọn tháng</span>
            <select
              value={month}
              onChange={handleMonthChange}
              aria-label="Chọn tháng"
              className={`${MONTH_SELECT_CLASSES} sm:w-auto`}
            >
              {monthOptions.map((option) => (
                <option key={option} value={option}>
                  Tháng {formatMonthLabel(option)}
                </option>
              ))}
            </select>
          </label>
        </header>

        {formOpen && (
          <BudgetFormPanel
            isEditing={hasExistingBudget}
            month={month}
            monthOptions={monthOptions}
            totalInput={totalInput}
            method={method}
            amount={amount}
            limitInputs={limitInputs}
            fieldErrors={fieldErrors}
            groupTotalError={groupTotalError}
            submitting={submitting}
            errorMessage={errorMessage}
            onClose={closeForm}
            onMonthChange={handleFormMonthChange}
            onSubmit={handleSubmit}
            onTotalChange={(value) => {
              setTotalInput(value);
              clearFieldError("total");
              setGroupTotalError(null);
            }}
            onMethodChange={(option) => {
              setMethod(option);
              setFieldErrors({});
              setGroupTotalError(null);
            }}
            onCustomizeFromPlan={() => {
              setLimitInputs(limitInputs);
              setMethod(null);
              setFieldErrors({});
              setGroupTotalError(null);
            }}
            onCategoryLimitChange={(category, value) => {
              setLimitInputs((prev) => ({
                ...prev,
                [category]: value,
              }));
              clearFieldError(category);
              setGroupTotalError(null);
            }}
          />
        )}

        {confirmDelete && budget && (
          <DeleteBudgetDialog
            monthLabel={formatMonthLabel(month)}
            total={budget.total}
            deleting={deleting}
            errorMessage={errorMessage}
            onCancel={() => setConfirmDelete(false)}
            onConfirm={handleConfirmDelete}
          />
        )}

        {dataForMonth === undefined ? (
          <p
            role="status"
            className="text-body-md text-on-surface-variant font-normal"
          >
            Đang tải ngân sách...
          </p>
        ) : dataForMonth.budget === null ? (
          <BudgetEmptyState
            onStart={() => openForm(null)}
            disabled={busy}
          />
        ) : (
          <BudgetOverview
            budget={dataForMonth.budget}
            expenses={dataForMonth.expenses}
            fixedExpenses={dataForMonth.fixedExpenses}
            tasteType={tasteType}
            actionsDisabled={busy}
            onEdit={() => openForm(budget)}
            onDelete={requestDelete}
          />
        )}
      </section>
    </>
  );
}
