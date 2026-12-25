import { describe, expect, it } from "vitest";
import { CATEGORIES, type Budget, type SpendingType } from "../utils/db.ts";
import {
  monthlyUsage,
  categoryStatusFromTotals,
  usageFromTotals,
  categoryBudgetStatus,
  getBudgetStatus,
  savingSuggestion,
  type BudgetStatus,
} from "./budgetService.ts";
import {
  spendingFromTotals,
  sumByCategory,
  totalSpending,
  type ExpenseLike,
} from "./forecastService.ts";

const LIMIT = 1_000_000;

interface ThresholdCase {
  tasteType: SpendingType;
  thresholdPercent: number;
  below: number;
  atThreshold: number;
  atLimit: number;
  over: number;
}

// Biên cho từng khẩu vị: 90 / 80 / 70 phần trăm.
const THRESHOLD_CASES: ThresholdCase[] = [
  {
    tasteType: "saving",
    thresholdPercent: 90,
    below: 899_000,
    atThreshold: 900_000,
    atLimit: 1_000_000,
    over: 1_200_000,
  },
  {
    tasteType: "balanced",
    thresholdPercent: 80,
    below: 799_000,
    atThreshold: 800_000,
    atLimit: 1_000_000,
    over: 1_200_000,
  },
  {
    tasteType: "relaxed",
    thresholdPercent: 70,
    below: 699_000,
    atThreshold: 700_000,
    atLimit: 1_000_000,
    over: 1_200_000,
  },
];

describe("getBudgetStatus", () => {
  it.each(THRESHOLD_CASES)(
    "$tasteType: $below / 1.000.000 (dưới $thresholdPercent%) -> safe",
    ({ tasteType, thresholdPercent, below }) => {
      const result = getBudgetStatus(below, LIMIT, tasteType);

      expect(result.status).toBe("safe");
      expect(result.label).toBe("An toàn");
      expect(result.ratio).toBeCloseTo(below / LIMIT, 10);
      expect(result.spentPercent).toBeCloseTo((below / LIMIT) * 100, 10);
      expect(result.thresholdPercent).toBe(thresholdPercent);
    },
  );

  it.each(THRESHOLD_CASES)(
    "$tasteType: $atThreshold / 1.000.000 (đúng $thresholdPercent%) -> warning",
    ({ tasteType, thresholdPercent, atThreshold }) => {
      const result = getBudgetStatus(atThreshold, LIMIT, tasteType, "alerts");

      expect(result.status).toBe("warning");
      expect(result.label).toBe("Sắp vượt");
      expect(result.ratio).toBeCloseTo(atThreshold / LIMIT, 10);
      expect(result.spentPercent).toBeCloseTo(thresholdPercent, 10);
      expect(result.thresholdPercent).toBe(thresholdPercent);
    },
  );

  it.each(THRESHOLD_CASES)(
    "$tasteType: đúng 100% ($atLimit) -> safe",
    ({ tasteType, atLimit }) => {
      const result = getBudgetStatus(atLimit, LIMIT, tasteType);

      expect(result.status).toBe("safe");
      expect(result.label).toBe("An toàn");
      expect(result.ratio).toBe(1);
      expect(result.spentPercent).toBe(100);
    },
  );

  it.each(THRESHOLD_CASES)(
    "$tasteType: vượt 100% ($over) -> exceeded",
    ({ tasteType, over }) => {
      const result = getBudgetStatus(over, LIMIT, tasteType);

      expect(result.status).toBe("exceeded");
      expect(result.label).toBe("Đã vượt");
      expect(result.ratio).toBeCloseTo(over / LIMIT, 10);
      expect(result.spentPercent).toBeCloseTo((over / LIMIT) * 100, 10);
    },
  );

  it.each([
    { label: "limit = 0", limit: 0 },
    { label: "limit = null", limit: null },
    { label: "limit = undefined", limit: undefined },
  ])("$label -> no-budget", ({ limit }) => {
    const result = getBudgetStatus(500_000, limit, "balanced");

    expect(result).toEqual({
      status: "no-budget",
      label: "Chưa đặt ngân sách",
      ratio: null,
      spentPercent: null,
      thresholdPercent: 80,
    });
  });

  it.each([
    { tasteType: "saving", thresholdPercent: 90 },
    { tasteType: "balanced", thresholdPercent: 80 },
    { tasteType: "relaxed", thresholdPercent: 70 },
  ] satisfies Array<{ tasteType: SpendingType; thresholdPercent: number }>)(
    "$tasteType: no-budget vẫn trả thresholdPercent = $thresholdPercent",
    ({ tasteType, thresholdPercent }) => {
      const result = getBudgetStatus(0, null, tasteType);
      expect(result.status).toBe("no-budget");
      expect(result.thresholdPercent).toBe(thresholdPercent);
    },
  );

  it("spent âm -> coi như 0, safe", () => {
    const result = getBudgetStatus(-500_000, LIMIT, "saving");

    expect(result.status).toBe("safe");
    expect(result.ratio).toBe(0);
    expect(result.spentPercent).toBe(0);
  });

  it("spent = 0 -> safe", () => {
    const result = getBudgetStatus(0, LIMIT, "relaxed");
    expect(result.status).toBe("safe");
    expect(result.ratio).toBe(0);
    expect(result.spentPercent).toBe(0);
  });
});

describe("savingSuggestion", () => {
  it.each([
    { tasteType: "saving", ratePercent: 30, amount: 3_000_000 },
    { tasteType: "balanced", ratePercent: 20, amount: 2_000_000 },
    { tasteType: "relaxed", ratePercent: 10, amount: 1_000_000 },
  ] satisfies Array<{
    tasteType: SpendingType;
    ratePercent: number;
    amount: number;
  }>)(
    "$tasteType: 10.000.000 -> $ratePercent% = $amount",
    ({ tasteType, ratePercent, amount }) => {
      expect(savingSuggestion(10_000_000, tasteType)).toEqual({
        ratePercent,
        amount,
      });
    },
  );

  it("tổng âm -> 0 đồng", () => {
    expect(savingSuggestion(-5_000_000, "saving")).toEqual({
      ratePercent: 30,
      amount: 0,
    });
  });

  it("tổng 0 -> 0 đồng", () => {
    expect(savingSuggestion(0, "balanced")).toEqual({
      ratePercent: 20,
      amount: 0,
    });
  });

  it("làm tròn tới đồng", () => {
    // 9.999.999 × 20% = 1.999.999,8 -> 2.000.000
    expect(savingSuggestion(9_999_999, "balanced").amount).toBe(2_000_000);
    // 333.333 × 30% = 99.999,9 -> 100.000
    expect(savingSuggestion(333_333, "saving").amount).toBe(100_000);
  });
});

describe("categoryBudgetStatus", () => {
  const BUDGET: Budget = {
    month: "2026-12",
    total: 10_000_000,
    categoryLimits: {
      "Nhà ở & Tiện ích": 3_000_000,
      "Ăn uống & Nhu yếu phẩm": 2_000_000,
      "Di chuyển": 500_000,
    },
  };

  const EXPENSES: ExpenseLike[] = [
    {
      amount: 3_000_000,
      date: "2026-12-01",
      category: "Nhà ở & Tiện ích",
      isFixed: true,
    },
    {
      amount: 1_600_000,
      date: "2026-12-05",
      category: "Ăn uống & Nhu yếu phẩm",
      isFixed: false,
    },
    {
      amount: 100_000,
      date: "2026-12-07",
      category: "Di chuyển",
      isFixed: false,
    },
    {
      amount: 400_000,
      date: "2026-12-09",
      category: "Giải trí & Giao lưu",
      isFixed: false,
    },
    // Tiết kiệm và trả nợ không cộng vào tổng chi tháng.
    {
      amount: 5_000_000,
      date: "2026-12-02",
      category: "Tiết kiệm & Đầu tư",
      isFixed: true,
    },
    {
      amount: 3_000_000,
      date: "2026-12-03",
      category: "Thanh toán nợ / Trả sau",
      isFixed: false,
    },
    // Tháng khác: bỏ qua
    {
      amount: 999_000,
      date: "2026-11-30",
      category: "Ăn uống & Nhu yếu phẩm",
      isFixed: false,
    },
  ];

  function findCategory(
    entries: ReturnType<typeof categoryBudgetStatus>,
    category: string,
  ) {
    const entry = entries.find((item) => item.category === category);
    if (!entry) throw new Error(`Thiếu nhóm ${category}`);
    return entry;
  }

  it("trả đủ 11 nhóm theo đúng thứ tự CATEGORIES", () => {
    const entries = categoryBudgetStatus(EXPENSES, BUDGET, "balanced");

    expect(entries).toHaveLength(11);
    expect(entries.map((entry) => entry.category)).toEqual([...CATEGORIES]);
  });

  it("nhóm vừa đủ hạn mức vẫn an toàn", () => {
    const entries = categoryBudgetStatus(EXPENSES, BUDGET, "balanced");
    const housing = findCategory(entries, "Nhà ở & Tiện ích");
    expect(housing.spent).toBe(3_000_000);
    expect(housing.limit).toBe(3_000_000);
    expect(housing.status.status).toBe("safe");
    expect(housing.status.label).toBe("An toàn");
  });

  it.each([
    [4_999_999, "An toàn"],
    [5_000_000, "An toàn"],
    [5_000_001, "Đã vượt"],
  ] as const)("hạn mức 5 triệu, chi %i -> %s", (spent, label) => {
    expect(getBudgetStatus(spent, 5_000_000, "balanced").label).toBe(label);
  });

  it("nhóm chưa đặt hạn mức -> limit null, no-budget", () => {
    const entries = categoryBudgetStatus(EXPENSES, BUDGET, "balanced");
    const entertainment = findCategory(entries, "Giải trí & Giao lưu");

    expect(entertainment.spent).toBe(400_000);
    expect(entertainment.limit).toBeNull();
    expect(entertainment.status).toEqual({
      status: "no-budget",
      label: "Chưa đặt ngân sách",
      ratio: null,
      spentPercent: null,
      thresholdPercent: 80,
    });
  });

  it("cộng các khoản tiết kiệm đúng tháng trên thẻ ngân sách", () => {
    const category = "Tiết kiệm & Đầu tư";
    const budget = { ...BUDGET, categoryLimits: { [category]: 6_000_000 } };
    const expenses: ExpenseLike[] = [
      ...EXPENSES,
      { category, amount: 400_000, date: "2026-12-10", isFixed: false },
      { category, amount: 900_000, date: "2026-11-30", isFixed: false },
    ];
    const entries = categoryBudgetStatus(expenses, budget, "balanced");
    const savings = findCategory(entries, category);
    expect(savings.spent).toBe(5_400_000);
    expect(savings.status.spentPercent).toBeCloseTo(90);
    expect(savings.status.label).toBe("An toàn");
    expect(totalSpending(expenses, budget.month)).toBe(5_100_000);
  });

  it("giữ nguyên cách loại khoản thanh toán nợ", () => {
    const entries = categoryBudgetStatus(EXPENSES, BUDGET, "balanced");
    expect(findCategory(entries, "Thanh toán nợ / Trả sau").spent).toBe(0);
  });

  it.each([
    { tasteType: "saving", expected: "safe" },
    { tasteType: "balanced", expected: "warning" },
    { tasteType: "relaxed", expected: "warning" },
  ] satisfies Array<{ tasteType: SpendingType; expected: BudgetStatus }>)(
    "$tasteType: Ăn uống 1.600.000 / 2.000.000 (80%) -> $expected",
    ({ tasteType, expected }) => {
      const entries = categoryBudgetStatus(
        EXPENSES,
        BUDGET,
        tasteType,
        "alerts",
      );
      const food = findCategory(entries, "Ăn uống & Nhu yếu phẩm");

      expect(food.status.status).toBe(expected);
    },
  );
});

describe("monthlyUsage", () => {
  const budget: Budget = {
    month: "2026-12",
    total: 10_000_000,
    categoryLimits: { "Tiết kiệm & Đầu tư": 3_000_000 },
  };
  it.each([
    [0, 0],
    [2_700_000, 0],
    [2_700_001, 1],
    [3_000_000, 300_000],
  ])("tiết kiệm %i, vượt %i", (amount, excess) => {
    const base = { date: "2026-12-01", isFixed: false };
    const usage = monthlyUsage(
      [
        { ...base, category: "Nhà ở & Tiện ích", amount: 5_000_000 },
        { ...base, category: "Ăn uống & Nhu yếu phẩm", amount: 1_300_000 },
        { ...base, category: "Gói đăng ký & Dịch vụ số", amount: 1_000_000 },
        { ...base, category: "Tiết kiệm & Đầu tư", amount },
        {
          ...base,
          category: "Tiết kiệm & Đầu tư",
          amount: 500_000,
          date: "2026-11-30",
        },
      ],
      budget,
    );
    expect(usage).toEqual({
      spending: 7_300_000,
      savings: amount,
      used: 7_300_000 + amount,
      excess,
    });
  });
});

it("dùng chung tổng nhóm mà vẫn tách chi tiêu, tiết kiệm và trả nợ", () => {
  const budget: Budget = {
    month: "2024-02",
    total: 100_000,
    categoryLimits: { "Di chuyển": 100_000, "Tiết kiệm & Đầu tư": 30_000 },
  };
  const base = { date: "2024-02-29", isFixed: true };
  const expenses: ExpenseLike[] = [
    { ...base, category: "Di chuyển", amount: 80_000 },
    { ...base, category: "Tiết kiệm & Đầu tư", amount: 40_000 },
    { ...base, category: "Thanh toán nợ / Trả sau", amount: 200_000 },
    { ...base, category: "Di chuyển", amount: 10_000, date: "2024-03-01" },
  ];
  const sums = sumByCategory(expenses, budget.month, "budget");
  expect(spendingFromTotals(sums)).toBe(80_000);
  expect(usageFromTotals(sums, budget)).toEqual({
    spending: 80_000,
    savings: 40_000,
    used: 120_000,
    excess: 20_000,
  });
  const statuses = categoryStatusFromTotals(sums, budget, "balanced", "alerts");
  expect(
    statuses
      .filter((item) => item.limit !== null)
      .map((item) => item.status.status),
  ).toEqual(["warning", "exceeded"]);
});
