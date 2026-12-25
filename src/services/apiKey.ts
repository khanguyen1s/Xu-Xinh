// Chỉ giữ khóa đang dùng trong bộ nhớ của trang.
const legacyName = "xuxinh.geminiKey";
let activeKey: string | null = null;
export const getKey = () => activeKey;
export const hasKey = () => activeKey !== null;

const stores = ["sessionStorage", "localStorage"] as const;

export function hasLegacyKey() {
  return stores.some((store) => {
    try {
      return globalThis[store].getItem(legacyName) !== null;
    } catch {
      return false;
    }
  });
}

export function clearKey() {
  activeKey = null;
  let cleared = true;
  for (const store of stores) {
    try {
      globalThis[store].removeItem(legacyName);
    } catch {
      cleared = false;
    }
  }
  return cleared;
}

export function saveKey(key: string) {
  const cleared = clearKey();
  activeKey = key.trim() || null;
  return cleared;
}

export const clearAllKeys = clearKey;
