import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearKey,
  getKey,
  getKeyStorage,
  getKeySession,
  subscribeToKeyChanges,
  hasKey,
  hasLegacyKey,
  saveKey,
  geminiKeyError,
} from "./apiKey.ts";

const LEGACY_KEY = "xuxinh.geminiKey";
const GEMINI_KEY = "xuxinh.geminiKey.v2";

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

beforeEach(() => {
  vi.stubGlobal("sessionStorage", createStorageStub());
  vi.stubGlobal("localStorage", createStorageStub());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Gemini key", () => {
  it("làm mới phiên gợi ý khi thay hoặc xóa khóa mà không lộ giá trị", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToKeyChanges(listener);
    try {
      expect(getKeySession()).toBeNull();
      saveKey("sample-first");
      const session = getKeySession();
      expect(session).not.toBeNull();
      expect(getKeySession()).toBe(session);
      expect(JSON.stringify(session)).not.toContain("sample-first");
      saveKey("sample-second");
      expect(getKeySession()).not.toBe(session);
      clearKey();
      expect(getKeySession()).toBeNull();
      expect(listener.mock.calls).toEqual([[], [], []]);
    } finally {
      unsubscribe();
    }
    saveKey("sample-third");
    expect(listener).toHaveBeenCalledTimes(3);
  });
  it("mặc định chỉ lưu tạm trong thẻ hiện tại", () => {
    expect(saveKey("  fake-key  ")).toBe(true);
    expect(getKey()).toBe("fake-key");
    expect(getKeyStorage()).toBe("sessionStorage");
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("fake-key");
    expect(localStorage.length).toBe(0);
    globalThis.sessionStorage = createStorageStub();
    expect(hasKey()).toBe(false);
  });

  it("chỉ lưu lâu dài khi bật ghi nhớ và bỏ bản tạm", () => {
    saveKey("first");
    expect(saveKey("  next  ", true)).toBe(true);
    expect(sessionStorage.length).toBe(0);
    expect(localStorage.getItem(GEMINI_KEY)).toBe("next");
    globalThis.sessionStorage = createStorageStub();
    expect(getKey()).toBe("next");
    expect(getKeyStorage()).toBe("localStorage");
  });

  it("tắt ghi nhớ chuyển khóa về bộ nhớ tạm và xóa bản lưu lâu dài", () => {
    saveKey("demo", true);
    expect(saveKey("demo", false)).toBe(true);
    expect(localStorage.getItem(GEMINI_KEY)).toBeNull();
    expect(sessionStorage.getItem(GEMINI_KEY)).toBe("demo");
    expect(getKeyStorage()).toBe("sessionStorage");
  });

  it("không mất khóa đang dùng nếu trình duyệt từ chối ghi nhớ", () => {
    saveKey("first");
    localStorage.setItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("new", true)).toBe(false);
    expect(getKey()).toBe("first");
    expect(getKeyStorage()).toBe("sessionStorage");
  });

  it("không tự lưu lâu dài khi trình duyệt chặn lưu tạm", () => {
    sessionStorage.setItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("test")).toBe(false);
    expect(localStorage.length).toBe(0);
    expect(hasKey()).toBe(false);
  });

  it("đọc riêng từng bộ nhớ nếu bị chặn quyền", () => {
    saveKey("test", true);
    sessionStorage.getItem = () => {
      throw new Error("blocked");
    };
    expect(getKey()).toBe("test");
    localStorage.getItem = () => {
      throw new Error("blocked");
    };
    expect(getKeyStorage()).toBeNull();
  });

  it.each(["localStorage", "sessionStorage"] as const)(
    "không dùng lại khóa từ %s",
    (store) => {
      globalThis[store].setItem(LEGACY_KEY, "old");
      expect(hasLegacyKey()).toBe(true);
      expect(getKey()).toBeNull();
      saveKey("new");
      expect(hasLegacyKey()).toBe(false);
      expect(getKey()).toBe("new");
    },
  );
  it("xóa cả khóa tạm và bản cũ", () => {
    saveKey("fake");
    localStorage.setItem(GEMINI_KEY, "another");
    localStorage.setItem(LEGACY_KEY, "old");
    sessionStorage.setItem(LEGACY_KEY, "old");
    expect(clearKey()).toBe(true);
    expect(hasLegacyKey()).toBe(false);
    expect(hasKey()).toBe(false);
  });
  it("không lưu chuỗi trống", () => {
    saveKey("active", true);
    saveKey("   ");
    expect(hasKey()).toBe(false);
  });
  it("vẫn lưu tạm khi trình duyệt chặn bộ nhớ lâu dài", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(saveKey("demo")).toBe(true);
    expect(getKeyStorage()).toBe("sessionStorage");
    expect(saveKey("demo", true)).toBe(false);
    expect(getKey()).toBe("demo");
  });
  it("không để lại hai bản nếu không xóa được khóa tạm khi bật ghi nhớ", () => {
    saveKey("demo");
    sessionStorage.removeItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("demo", true)).toBe(false);
    expect(localStorage.length).toBe(0);
    expect(getKeyStorage()).toBe("sessionStorage");
  });
  it("báo lỗi nếu không xóa được bản cũ", () => {
    localStorage.setItem(LEGACY_KEY, "old");
    localStorage.removeItem = () => {
      throw new Error("blocked");
    };
    expect(saveKey("fake")).toBe(false);
    expect(clearKey()).toBe(false);
    expect(hasKey()).toBe(false);
  });
});

describe("Kiểm tra khóa Gemini trước khi bật", () => {
  it.each(["", "  ", "có dấu", "key with spaces", "https://example.com/key"])(
    "chặn chuỗi không hợp lệ %j mà không đổi khóa đang dùng",
    (input) => {
      saveKey("previous-test-key");
      expect(geminiKeyError(input)).toBeTruthy();
      if (input.trim()) expect(saveKey(input, true)).toBe(false);
      expect(getKey()).toBe("previous-test-key");
    },
  );

  it("cho phép dán khóa có khoảng trắng ở hai đầu mà chưa kích hoạt", () => {
    expect(geminiKeyError("  test_key-123  ")).toBeNull();
    expect(hasKey()).toBe(false);
  });
});
