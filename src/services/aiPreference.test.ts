import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  getAiSuggestionsEnabled,
  setAiSuggestionsEnabled,
} from "./aiPreference.ts";

// aiPreference.ts đọc/ghi localStorage toàn cục và bắt mọi ngoại lệ. Ở đây
// thay bằng stub Map-based theo đúng pattern apiKey.test.ts để kiểm tra ngữ
// nghĩa lưu trữ: mặc định bật khi chưa lưu, tắt/bật được ghi nhớ qua các lần
// mở trang, storage lỗi thì quay về mặc định bật.

const AI_SUGGESTIONS_KEY = "xuxinh.useAiSuggestions";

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

const originalLocalStorage = globalThis.localStorage;

beforeEach(() => {
  globalThis.localStorage = createStorageStub();
});

afterEach(() => {
  globalThis.localStorage = originalLocalStorage;
});

describe("aiPreference — bật/tắt AI gợi ý nhóm", () => {
  it("mặc định bật khi chưa từng lưu lựa chọn", () => {
    expect(getAiSuggestionsEnabled()).toBe(true);
  });

  it("tắt: ghi false vào localStorage riêng và đọc lại false", () => {
    setAiSuggestionsEnabled(false);
    expect(localStorage.getItem(AI_SUGGESTIONS_KEY)).toBe("false");
    expect(getAiSuggestionsEnabled()).toBe(false);
  });

  it("bật lại: ghi true và đọc lại true", () => {
    setAiSuggestionsEnabled(false);
    setAiSuggestionsEnabled(true);
    expect(localStorage.getItem(AI_SUGGESTIONS_KEY)).toBe("true");
    expect(getAiSuggestionsEnabled()).toBe(true);
  });

  it("chỉ lưu đúng cờ ưu tiên, không chứa khoá API hay dữ liệu khác", () => {
    setAiSuggestionsEnabled(false);
    expect(localStorage.length).toBe(1);
    expect(localStorage.key(0)).toBe(AI_SUGGESTIONS_KEY);
    expect(localStorage.getItem(AI_SUGGESTIONS_KEY)).toBe("false");
  });

  it("giá trị lạ trong storage -> mặc định bật", () => {
    localStorage.setItem(AI_SUGGESTIONS_KEY, "khong-hop-le");
    expect(getAiSuggestionsEnabled()).toBe(true);
  });

  it("storage bị chặn (ném lỗi) -> mặc định bật, set không ném", () => {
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
    globalThis.localStorage = blocked;

    expect(getAiSuggestionsEnabled()).toBe(true);
    expect(() => setAiSuggestionsEnabled(false)).not.toThrow();
    expect(() => setAiSuggestionsEnabled(true)).not.toThrow();
  });
});
