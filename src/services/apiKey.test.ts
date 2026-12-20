import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  clearKey,
  getKey,
  hasKey,
  isKeyRemembered,
  saveKey,
} from "./apiKey.ts";

//apiKey.ts đọc/ghi qua sessionStorage/localStorage toàn cục và bắt mọi
//ngoại lệ. Ở đây thay bằng stub Map-based không ném lỗi (khác chế độ riêng
//tư của trình duyệt thật) để kiểm tra đúng ngữ nghĩa lưu trữ:
//remember=false -> chỉ sessionStorage; remember=true -> chỉ localStorage;
//luôn xoá bản sao ở kho còn lại trước khi ghi.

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
  globalThis.sessionStorage = originalSessionStorage;
  globalThis.localStorage = originalLocalStorage;
});

describe("apiKey — Gemini (nhà cung cấp AI duy nhất của vòng này)", () => {
  it("saveKey(key, false) chỉ ghi sessionStorage và xoá bản sao localStorage", () => {
    localStorage.setItem(GEMINI_KEY, "cu");
    saveKey("moi", false);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("moi");
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
  });

  it("saveKey(key, true) chỉ ghi localStorage và xoá bản sao sessionStorage", () => {
    sessionStorage.setItem(GEMINI_KEY, "cu");
    saveKey("moi", true);
    expect(localStorage.getItem(GEMINI_KEY)).toBe("moi");
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
  });

  it("saveKey cắt khoảng trắng thừa trước khi lưu", () => {
    saveKey("  ai-key  ", false);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("ai-key");
  });

  it("key rỗng/chỉ toàn khoảng trắng xoá cả hai kho và không lưu gì", () => {
    sessionStorage.setItem(GEMINI_KEY, "cu");
    localStorage.setItem(GEMINI_KEY, "cu");

    saveKey("   ", false);
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();

    saveKey("", true);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.length).toBe(0);
  });

  it("getKey đọc sessionStorage trước, rồi mới đến localStorage", () => {
    sessionStorage.setItem(GEMINI_KEY, "session");
    localStorage.setItem(GEMINI_KEY, "local");
    expect(getKey()).toBe("session");

    sessionStorage.removeItem(GEMINI_KEY);
    expect(getKey()).toBe("local");
  });

  it("clearKey xoá key ở cả hai kho", () => {
    saveKey("abc", true);
    sessionStorage.setItem(GEMINI_KEY, "abc");
    clearKey();
    expect(getKey()).toBeNull();
    expect(sessionStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
  });

  it("hasKey/isKeyRemembered phản ánh trạng thái lưu", () => {
    expect(hasKey()).toBe(false);
    expect(isKeyRemembered()).toBe(false);

    saveKey("abc", false);
    expect(hasKey()).toBe(true);
    expect(isKeyRemembered()).toBe(false);

    saveKey("abc", true);
    expect(hasKey()).toBe(true);
    expect(isKeyRemembered()).toBe(true);

    clearKey();
    expect(hasKey()).toBe(false);
    expect(isKeyRemembered()).toBe(false);
  });

  it("storage ném lỗi (bị chặn) vẫn không làm API ném theo", () => {
    const blocked: Storage = {
      length: 0,
      key: () => null,
      getItem: () => {
        throw new Error("storage bị chặn");
      },
      setItem: () => {
        throw new Error("storage bị chặn");
      },
      removeItem: () => {},
      clear: () => {},
    };
    globalThis.sessionStorage = blocked;
    globalThis.localStorage = blocked;

    expect(() => saveKey("abc", true)).not.toThrow();
    expect(() => clearKey()).not.toThrow();
    expect(getKey()).toBeNull();
    expect(hasKey()).toBe(false);
    expect(isKeyRemembered()).toBe(false);
  });
});
