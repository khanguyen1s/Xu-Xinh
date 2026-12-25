import { afterEach, expect, it, vi } from "vitest";
import { clearAllData } from "./backupService.ts";
import { getKey, saveKey, clearKey } from "./apiKey.ts";
import { db } from "../utils/db.ts";

vi.mock("../utils/db.ts", async (importOriginal) => {
  const original = await importOriginal<typeof import("../utils/db.ts")>();
  const table = () => ({ clear: vi.fn() });
  return {
    ...original,
    db: {
      transaction: vi.fn(
        (_mode: string, _tables: unknown, run: () => Promise<void>) => run(),
      ),
      expenses: table(),
      budgets: table(),
      corrections: table(),
      profile: table(),
      lessonProgress: table(),
    },
  };
});
afterEach(() => {
  clearKey();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("xóa cả năm bảng, khóa trong bộ nhớ và hai bản lưu cũ", async () => {
  const session = { removeItem: vi.fn() };
  const local = { removeItem: vi.fn() };
  vi.stubGlobal("sessionStorage", session);
  vi.stubGlobal("localStorage", local);
  saveKey("fake-key");
  vi.clearAllMocks();
  expect(await clearAllData()).toEqual({ keysCleared: true });
  expect(getKey()).toBeNull();
  for (const store of [session, local])
    expect(store.removeItem).toHaveBeenCalledWith("xuxinh.geminiKey");
  for (const t of [
    db.expenses,
    db.budgets,
    db.corrections,
    db.profile,
    db.lessonProgress,
  ])
    expect(t.clear).toHaveBeenCalledOnce();
});
it("tắt Gemini và báo lỗi nếu trình duyệt chặn xóa bản cũ", async () => {
  vi.stubGlobal("sessionStorage", { removeItem: vi.fn() });
  vi.stubGlobal("localStorage", {
    removeItem: () => {
      throw new Error("blocked");
    },
  });
  saveKey("fake-key");
  expect(await clearAllData()).toEqual({ keysCleared: false });
  expect(getKey()).toBeNull();
});
