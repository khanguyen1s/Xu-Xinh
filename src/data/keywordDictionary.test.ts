/**
 * Tests cho từ điển từ khóa (src/data/keywordDictionary.ts, nguồn: thành viên C – Khánh)
 * trên dataset gán nhãn (src/data/labeledExpenses.json – 261 dòng: 181 dev / 80 test).
 *
 * Mục tiêu: đo độ chính xác của lớp phân loại dự phòng cuối (Plan.md §5)
 * trên dataset gán nhãn. KHÔNG chỉnh từ điển để nâng điểm – nếu tụt dưới
 * ngưỡng 0.85 thì để test fail và báo lại thành viên C.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  classifyByKeywords,
  findDuplicateKeywords,
  parseAmountVN,
} from "./keywordDictionary.ts";
import type { Category } from "../utils/db.ts";

interface LabeledExpense {
  id: string;
  description: string;
  amount: number;
  category: Category;
  split: string;
  note: string;
}

interface Mismatch {
  id: string;
  description: string;
  expected: Category;
  predicted: Category;
  matchedKeyword: string | null;
}

interface AccuracyReport {
  correct: number;
  total: number;
  accuracy: number;
  perCategory: Map<Category, { correct: number; total: number }>;
  mismatches: Mismatch[];
}

function measure(rows: LabeledExpense[]): AccuracyReport {
  const perCategory = new Map<Category, { correct: number; total: number }>();
  const mismatches: Mismatch[] = [];
  let correct = 0;
  for (const row of rows) {
    const { category, matchedKeyword } = classifyByKeywords(row.description);
    const stat = perCategory.get(row.category) ?? { correct: 0, total: 0 };
    stat.total += 1;
    if (category === row.category) {
      correct += 1;
      stat.correct += 1;
    } else {
      mismatches.push({
        id: row.id,
        description: row.description,
        expected: row.category,
        predicted: category,
        matchedKeyword,
      });
    }
    perCategory.set(row.category, stat);
  }
  return {
    correct,
    total: rows.length,
    accuracy: rows.length === 0 ? 0 : correct / rows.length,
    perCategory,
    mismatches,
  };
}

const labeled: LabeledExpense[] = JSON.parse(
  readFileSync(new URL("./labeledExpenses.json", import.meta.url), "utf8"),
) as LabeledExpense[];

describe("keywordDictionary", () => {
  it("không có từ khóa nào bị khai báo ở 2 nhóm", () => {
    expect(findDuplicateKeywords()).toEqual([]);
  });

  describe("quy ước từ Plan.md §5", () => {
    it("nước uống hàng ngày → Ăn uống & Nhu yếu phẩm", () => {
      expect(classifyByKeywords("nước uống hàng ngày").category).toBe(
        "Ăn uống & Nhu yếu phẩm",
      );
    });

    it("cà phê / trà sữa → Giải trí & Giao lưu", () => {
      expect(classifyByKeywords("cà phê").category).toBe("Giải trí & Giao lưu");
      expect(classifyByKeywords("trà sữa").category).toBe(
        "Giải trí & Giao lưu",
      );
    });

    it("trả shopee paylater → Thanh toán nợ / Trả sau", () => {
      expect(classifyByKeywords("trả shopee paylater").category).toBe(
        "Thanh toán nợ / Trả sau",
      );
    });

    it("gửi tiết kiệm → Tiết kiệm & Đầu tư", () => {
      expect(classifyByKeywords("gửi tiết kiệm").category).toBe(
        "Tiết kiệm & Đầu tư",
      );
    });

    it("văn bản lạ → Khác với matchedKeyword null", () => {
      expect(classifyByKeywords("khong ro y nghia")).toEqual({
        category: "Khác",
        matchedKeyword: null,
      });
    });

    it("bỏ số tiền trước khi so khớp: 'cơm 50k' vẫn khớp từ khóa 'cơm'", () => {
      // matchedKeyword là dạng đã chuẩn hóa (bỏ dấu) – xem KeywordResult.
      expect(classifyByKeywords("cơm 50k")).toEqual({
        category: "Ăn uống & Nhu yếu phẩm",
        matchedKeyword: "com",
      });
    });

    it("viết tắt 'cf' khớp 'cà phê'", () => {
      expect(classifyByKeywords("cf")).toEqual({
        category: "Giải trí & Giao lưu",
        matchedKeyword: "ca phe",
      });
    });
  });

  describe("parseAmountVN", () => {
    const amountCases: Array<[string, number]> = [
      ["50k", 50000],
      ["1tr5", 1500000],
      ["1.5tr", 1500000],
      ["2 triệu", 2000000],
      ["35.000đ", 35000],
    ];
    it.each(amountCases)("'%s' → %i đồng", (text, expected) => {
      expect(parseAmountVN(text)).toBe(expected);
    });

    it("trả về null với văn bản không phải số tiền", () => {
      expect(parseAmountVN("xin chao")).toBeNull();
    });
  });

  describe("độ chính xác trên labeledExpenses.json", () => {
    it("dataset đúng 261 dòng (181 dev / 80 test)", () => {
      expect(labeled).toHaveLength(261);
      expect(labeled.filter((r) => r.split === "dev")).toHaveLength(181);
      expect(labeled.filter((r) => r.split === "test")).toHaveLength(80);
    });

    it("độ chính xác >= 0.85 toàn phần và >= 0.85 trên split test", () => {
      const overall = measure(labeled);
      const dev = measure(labeled.filter((r) => r.split === "dev"));
      const test = measure(labeled.filter((r) => r.split === "test"));

      const fmt = (r: AccuracyReport) =>
        `${r.correct}/${r.total} = ${(r.accuracy * 100).toFixed(2)}%`;

      console.log("Độ chính xác từ điển từ khóa trên dataset gán nhãn:");
      console.log(`  overall : ${fmt(overall)}`);
      console.log(`  dev     : ${fmt(dev)}`);
      console.log(`  test    : ${fmt(test)}`);
      console.log("  theo nhóm (correct/total):");
      for (const [category, stat] of overall.perCategory) {
        console.log(
          `    ${category}: ${stat.correct}/${stat.total}` +
            ` = ${((stat.correct / stat.total) * 100).toFixed(1)}%`,
        );
      }
      if (overall.mismatches.length > 0) {
        console.log("  các dòng sai (expected vs predicted):");
        for (const m of overall.mismatches) {
          console.log(
            `    ${m.id} "${m.description}" → expected "${m.expected}",` +
              ` predicted "${m.predicted}"` +
              (m.matchedKeyword
                ? ` (khớp "${m.matchedKeyword}")`
                : " (không khớp từ khóa)"),
          );
        }
      }

      expect(overall.accuracy).toBeGreaterThanOrEqual(0.85);
      expect(test.accuracy).toBeGreaterThanOrEqual(0.85);
    });
  });
});
