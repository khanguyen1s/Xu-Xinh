import { describe, expect, it } from "vitest";
import { normalizeDescriptionKey } from "./normalizeDescription.ts";

// Các biến thể trong cùng một nhóm phải cho ra đúng cùng một khóa.
const EQUIVALENCE_TABLE: ReadonlyArray<{
  expected: string;
  inputs: readonly string[];
}> = [
  { expected: "bun bo", inputs: ["  Bún  Bò ", "bun bo", "BÚN-BÒ!!"] },
  {
    expected: "ca phe sua",
    inputs: ["Cà phê sữa", "ca phe sua", "  CÀ-PHÊ_SỮA  "],
  },
  { expected: "di cho", inputs: ["đi chợ", "di cho", "Đi Chợ!!!"] },
  {
    expected: "tra sua 35k",
    inputs: ["trà sữa 35k", "TRÀ SỮA 35K", "  trà\u00A0sữa\t35k\n"],
  },
];

// Đầu vào bổ sung để kiểm tra tính bất biến (idempotence).
const IDEMPOTENCE_SAMPLES: readonly string[] = [
  ...EQUIVALENCE_TABLE.flatMap((row) => row.inputs),
  "Học phí học kỳ 2 (đợt 1) - 5.000.000đ",
  "Cà phê ☕ sáng",
  "",
  "   ",
];

describe("normalizeDescriptionKey", () => {
  it.each(EQUIVALENCE_TABLE)(
    'gộp các biến thể của "$expected" về cùng một khóa',
    ({ expected, inputs }) => {
      for (const input of inputs) {
        expect(normalizeDescriptionKey(input), JSON.stringify(input)).toBe(
          expected,
        );
      }
    },
  );

  it.each([
    ["  Bún  Bò ", "bun bo"],
    ["BÚN-BÒ!!", "bun bo"],
    ["Cà phê sữa", "ca phe sua"],
    ["đi chợ", "di cho"],
    ["Đi Chợ!!!", "di cho"],
    ["trà\u00A0sữa\t35k\n", "tra sua 35k"],
    ["Học phí kỳ 2 (đợt 1) - 5.000.000đ", "hoc phi ky 2 dot 1 5 000 000d"],
  ])("chuẩn hóa %j -> %j", (input, expected) => {
    expect(normalizeDescriptionKey(input)).toBe(expected);
  });

  it.each(IDEMPOTENCE_SAMPLES)(
    "bất biến: chuẩn hóa lần hai của %j không đổi",
    (input) => {
      const once = normalizeDescriptionKey(input);
      expect(normalizeDescriptionKey(once)).toBe(once);
    },
  );

  it.each(["", "   ", "\t\n  ", "\u00A0\u00A0", " !!! --- "])(
    "đầu vào rỗng/chỉ khoảng trắng hoặc dấu câu %j -> chuỗi rỗng",
    (input) => {
      expect(normalizeDescriptionKey(input)).toBe("");
    },
  );
});
