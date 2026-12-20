import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import {
  importBackupText,
  MAX_BACKUP_BYTES,
  validateBackup,
} from "./backupService.ts";

// Node không có IndexedDB nên mọi ca ở đây đều dừng trước bước ghi DB:
// validateBackup là hàm thuần, còn importBackupText/importBackup phải ném lỗi
// ngay khi validate (trước db.transaction). Luồng nhập thành công — xoá rồi
// ghi lại các bảng trong transaction — cố ý KHÔNG kiểm thử ở đây vì cần
// IndexedDB thật (trình duyệt hoặc fake-indexeddb); repo chưa có hạ tầng đó.

const MINIMAL_BACKUP = {
  expenses: [],
  budgets: [],
  corrections: [],
  profile: null,
  lessonProgress: [],
};

const VALID_EXPENSE = {
  description: "bún bò",
  amount: 45_000,
  date: "2026-12-01",
  category: "Ăn uống & Nhu yếu phẩm",
  source: "rule",
  isFixed: false,
};

const VALID_BUDGET = {
  month: "2026-12",
  total: 3_000_000,
  categoryLimits: {},
};

const VALID_CORRECTION = {
  key: "Bún Bò",
  category: "Ăn uống & Nhu yếu phẩm",
};

const VALID_PROFILE = {
  id: "me",
  answers: { q1: 3 },
  type: "balanced",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

const VALID_PROGRESS = {
  lessonId: "quy-tac-50-30-20",
  completedAt: "2026-12-01T00:00:00.000Z",
};

const FULL_BACKUP = {
  expenses: [VALID_EXPENSE],
  budgets: [VALID_BUDGET],
  corrections: [VALID_CORRECTION],
  profile: VALID_PROFILE,
  lessonProgress: [VALID_PROGRESS],
};

// Kỳ vọng sau khi parse: chỉ key của correction bị đưa về chữ thường
// (correctionSchema.transform), các trường khác giữ nguyên.
const PARSED_FULL_BACKUP = {
  expenses: [VALID_EXPENSE],
  budgets: [VALID_BUDGET],
  corrections: [{ ...VALID_CORRECTION, key: "bún bò" }],
  profile: VALID_PROFILE,
  lessonProgress: [VALID_PROGRESS],
};

const BACKUP_KEYS = ["expenses", "budgets", "corrections", "profile"];

const DATE_PATTERN = /Ngày phải có dạng YYYY-MM-DD/;
const MONTH_PATTERN = /Tháng phải có dạng YYYY-MM/;
const POSITIVE_PATTERN = /Số tiền phải lớn hơn 0/;
const INTEGER_PATTERN = /Số tiền phải là số nguyên \(đơn vị đồng\)/;
const DB_LEAK_PATTERN = /indexedDB|Dexie/i;

// validateBackup ném ZodError cho mọi dữ liệu sai; pattern chỉ kiểm tra thêm
// thông điệp tiếng Việt hiển thị cho người dùng.
function expectZodError(data: unknown, pattern?: RegExp): void {
  expect(() => validateBackup(data)).toThrow(ZodError);
  if (pattern) {
    expect(() => validateBackup(data)).toThrow(pattern);
  }
}

describe("validateBackup — dữ liệu hợp lệ", () => {
  it("nhận bản tối thiểu: các bảng rỗng và profile null", () => {
    expect(validateBackup(MINIMAL_BACKUP)).toEqual(MINIMAL_BACKUP);
  });

  it("nhận file sao lưu cũ chưa có lessonProgress (mặc định [])", () => {
    const legacy = { ...MINIMAL_BACKUP };
    delete (legacy as Record<string, unknown>).lessonProgress;

    expect(validateBackup(legacy)).toEqual(MINIMAL_BACKUP);
  });

  it("nhận bản đầy đủ và chuẩn hoá key correction về chữ thường", () => {
    const parsed = validateBackup(FULL_BACKUP);

    expect(parsed).toEqual(PARSED_FULL_BACKUP);
    expect(parsed.corrections[0].key).toBe("bún bò");
    // Các trường khác không bị biến đổi (mô tả expense giữ nguyên dấu).
    expect(parsed.expenses[0].description).toBe("bún bò");
    expect(parsed.profile?.type).toBe("balanced");
  });
});

describe("validateBackup — từ chối dữ liệu sai", () => {
  it.each(BACKUP_KEYS)("thiếu khóa %s -> ZodError", (key) => {
    const data: Record<string, unknown> = { ...MINIMAL_BACKUP };
    delete data[key];

    expectZodError(data);
  });

  it("nhóm chi không có trong CATEGORIES -> ZodError", () => {
    expectZodError({
      ...MINIMAL_BACKUP,
      expenses: [{ ...VALID_EXPENSE, category: "Trà sữa" }],
    });
  });

  it("số tiền 0 -> ZodError Số tiền phải lớn hơn 0", () => {
    expectZodError(
      { ...MINIMAL_BACKUP, expenses: [{ ...VALID_EXPENSE, amount: 0 }] },
      POSITIVE_PATTERN,
    );
  });

  it("số tiền âm -> ZodError Số tiền phải lớn hơn 0", () => {
    expectZodError(
      { ...MINIMAL_BACKUP, expenses: [{ ...VALID_EXPENSE, amount: -45_000 }] },
      POSITIVE_PATTERN,
    );
  });

  it("số tiền lẻ 45000.5 -> ZodError Số tiền phải là số nguyên", () => {
    expectZodError(
      { ...MINIMAL_BACKUP, expenses: [{ ...VALID_EXPENSE, amount: 45_000.5 }] },
      INTEGER_PATTERN,
    );
  });

  it("ngày không tồn tại 2026-02-31 -> ZodError Ngày phải có dạng YYYY-MM-DD", () => {
    expectZodError(
      {
        ...MINIMAL_BACKUP,
        expenses: [{ ...VALID_EXPENSE, date: "2026-02-31" }],
      },
      DATE_PATTERN,
    );
  });

  it("tháng 2026-13 -> ZodError Tháng phải có dạng YYYY-MM", () => {
    expectZodError(
      { ...MINIMAL_BACKUP, budgets: [{ ...VALID_BUDGET, month: "2026-13" }] },
      MONTH_PATTERN,
    );
  });

  it("kiểu chi tiêu lạ rich -> ZodError", () => {
    expectZodError({
      ...MINIMAL_BACKUP,
      profile: { ...VALID_PROFILE, type: "rich" },
    });
  });

  it("tiến độ học thiếu mã bài -> ZodError Thiếu mã bài học", () => {
    expectZodError(
      {
        ...MINIMAL_BACKUP,
        lessonProgress: [{ ...VALID_PROGRESS, lessonId: "  " }],
      },
      /Thiếu mã bài học/,
    );
  });

  it("tiến độ học sai định dạng thời gian -> ZodError", () => {
    expectZodError({
      ...MINIMAL_BACKUP,
      lessonProgress: [{ ...VALID_PROGRESS, completedAt: "2026-12-01" }],
    });
  });

  it("profile id khác me -> ZodError", () => {
    expectZodError({
      ...MINIMAL_BACKUP,
      profile: { ...VALID_PROFILE, id: "other" },
    });
  });
});

describe("importBackupText — chặn trước khi chạm DB", () => {
  it("giới hạn kích thước là 2 MiB", () => {
    expect(MAX_BACKUP_BYTES).toBe(2 * 1024 * 1024);
  });

  it("file vượt 2 MiB -> File sao lưu quá lớn", async () => {
    const oversized = "x".repeat(MAX_BACKUP_BYTES + 1);

    await expect(importBackupText(oversized)).rejects.toThrow(
      /File sao lưu quá lớn/,
    );
  });

  it("chuỗi không phải JSON -> File sao lưu không phải JSON hợp lệ", async () => {
    await expect(importBackupText("{not json")).rejects.toThrow(
      /File sao lưu không phải JSON hợp lệ/,
    );
  });

  it("JSON hợp lệ nhưng sai cấu trúc -> ZodError, không lộ lỗi IndexedDB/Dexie", async () => {
    const text = JSON.stringify({ x: 1 });

    await expect(importBackupText(text)).rejects.toBeInstanceOf(ZodError);
    // Nếu validate chạy sau transaction thì lỗi sẽ đến từ Dexie/IndexedDB.
    await expect(importBackupText(text)).rejects.not.toThrow(DB_LEAK_PATTERN);
  });
});
