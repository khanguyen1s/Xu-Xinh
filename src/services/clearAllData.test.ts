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

function fakeStorage() {
  const data = new Map<string, string>();
  return {
    setItem: (key: string, value: string) => data.set(key, value),
    getItem: (key: string) => data.get(key) ?? null,
    removeItem: vi.fn((key: string) => {
      data.delete(key);
    }),
  };
}

it.each([false, true])(
  "xóa cả năm bảng và mọi khóa khi ghi nhớ là %s",
  async (remember) => {
    const session = fakeStorage();
    const local = fakeStorage();
    vi.stubGlobal("sessionStorage", session);
    vi.stubGlobal("localStorage", local);
    expect(saveKey("fake-key", remember)).toBe(true);
    expect(getKey()).toBe("fake-key");
    vi.clearAllMocks();
    expect(await clearAllData()).toEqual({ keysCleared: true });
    expect(getKey()).toBeNull();
    for (const store of [session, local]) {
      expect(store.removeItem).toHaveBeenCalledWith("xuxinh.geminiKey");
      expect(store.removeItem).toHaveBeenCalledWith("xuxinh.geminiKey.v2");
    }
    for (const t of [
      db.expenses,
      db.budgets,
      db.corrections,
      db.profile,
      db.lessonProgress,
    ])
      expect(t.clear).toHaveBeenCalledOnce();
  },
);
it("vẫn xóa khóa tạm và báo lỗi nếu trình duyệt chặn xóa bản cũ", async () => {
  const local = fakeStorage();
  vi.stubGlobal("sessionStorage", fakeStorage());
  vi.stubGlobal("localStorage", local);
  expect(saveKey("fake-key")).toBe(true);
  local.removeItem.mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(await clearAllData()).toEqual({ keysCleared: false });
  expect(getKey()).toBeNull();
});
