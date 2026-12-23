import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearKey, getKey, hasKey, hasLegacyKey, saveKey } from "./apiKey.ts";

const GEMINI_KEY = "xuxinh.geminiKey";

function createStorageStub(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    key(index: number): string | null {
      return [...data.keys()][index] ?? null;
    },
    getItem(key: string): string | null {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      data.set(key, String(value));
    },
    removeItem(key: string): void {
      data.delete(key);
    },
    clear(): void {
      data.clear();
    },
  };
}

const originalSessionStorage = globalThis.sessionStorage;
const originalLocalStorage = globalThis.localStorage;

beforeEach(() => {
  globalThis.sessionStorage = createStorageStub();
  globalThis.localStorage = createStorageStub();
});

afterEach(() => {
  clearKey();
  globalThis.sessionStorage = originalSessionStorage;
  globalThis.localStorage = originalLocalStorage;
});

describe("Gemini key", () => {
  it("chỉ giữ khóa trong bộ nhớ", () => {
    saveKey("  fake-key  ");
    expect(getKey()).toBe("fake-key");
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
  });
  it.each(["localStorage", "sessionStorage"] as const)(
    "không dùng lại khóa từ %s",
    (store) => {
      globalThis[store].setItem(GEMINI_KEY, "old");
      expect(hasLegacyKey()).toBe(true);
      expect(getKey()).toBeNull();
      saveKey("new");
      expect(hasLegacyKey()).toBe(false);
      expect(getKey()).toBe("new");
    },
  );
  it("xóa cả khóa tạm và bản cũ", () => {
    saveKey("fake");
    localStorage.setItem(GEMINI_KEY, "old");
    sessionStorage.setItem(GEMINI_KEY, "old");
    expect(clearKey()).toBe(true);
    expect(hasLegacyKey()).toBe(false);
    expect(hasKey()).toBe(false);
  });
  it("không lưu chuỗi trống", () => {
    saveKey("   ");
    expect(hasKey()).toBe(false);
  });
  it("báo lỗi nếu không xóa được bản cũ", () => {
    localStorage.removeItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("fake")).toBe(false);
    expect(clearKey()).toBe(false);
    expect(hasKey()).toBe(false);
  });
});
