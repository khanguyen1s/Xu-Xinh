// Tên mới để không tự kích hoạt khóa cũ khi chưa có sự đồng ý.
const keyName = "xuxinh.geminiKey.v2";
const legacyName = "xuxinh.geminiKey";
const stores = ["sessionStorage", "localStorage"] as const;
type KeyStore = (typeof stores)[number];

function readStoredKey(store: KeyStore, name: string) {
  try {
    return globalThis[store].getItem(name);
  } catch {
    // Trình duyệt có thể chặn riêng từng loại bộ nhớ.
    return null;
  }
}

function readKey() {
  for (const store of stores) {
    const key = readStoredKey(store, keyName)?.trim();
    if (key) return { key, store };
  }
  return null;
}

export const getKey = () => readKey()?.key ?? null;
export const getKeyStorage = () => readKey()?.store ?? null;
export const hasKey = () => readKey() !== null;

// Dấu hiệu phiên để làm mới gợi ý khi đổi khóa, không giữ API key trong React.
let session = { enabled: true };
const subscribers = new Set<() => void>();

function keyChanged() {
  session = { enabled: true };
  subscribers.forEach((notify) => notify());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === keyName || event.key === null) keyChanged();
  });
}

export function subscribeToKeyChanges(notify: () => void) {
  subscribers.add(notify);
  return () => {
    subscribers.delete(notify);
  };
}

export const getKeySession = () => (hasKey() ? session : null);

export function hasLegacyKey() {
  return stores.some((store) => readStoredKey(store, legacyName) !== null);
}

function removeStoredKey(store: KeyStore, name: string) {
  try {
    globalThis[store].removeItem(name);
    return true;
  } catch {
    return false;
  }
}

export function clearKey() {
  let cleared = true;
  for (const store of stores) {
    if (!removeStoredKey(store, keyName)) cleared = false;
    if (!removeStoredKey(store, legacyName)) cleared = false;
  }
  keyChanged();
  return cleared;
}

// Chỉ kiểm tra định dạng tại chỗ. Nhập khóa chưa gửi yêu cầu đến Google.
export function geminiKeyError(input: string): string | null {
  const key = input.trim();
  if (!key) return "Chưa nhập Gemini API key.";
  if (!/^[!-~]+$/.test(key) || key.includes("://")) {
    return "Chỉ nhập API key, không kèm đường dẫn hay khoảng trắng.";
  }
  return null;
}

export function saveKey(key: string, remember = false) {
  const trimmed = key.trim();
  if (!trimmed) return clearKey();
  if (geminiKeyError(trimmed)) return false;

  const target = remember ? "localStorage" : "sessionStorage";
  const other = remember ? "sessionStorage" : "localStorage";
  for (const store of stores) {
    if (
      readStoredKey(store, legacyName) !== null &&
      !removeStoredKey(store, legacyName)
    )
      return false;
  }
  try {
    globalThis[target].setItem(keyName, trimmed);
  } catch {
    return false;
  }
  // Chỉ bỏ bản đang dùng sau khi ghi thành công, tránh mất khóa khi đổi chế độ.
  if (
    readStoredKey(other, keyName) !== null &&
    !removeStoredKey(other, keyName)
  ) {
    removeStoredKey(target, keyName);
    keyChanged();
    return false;
  }
  keyChanged();
  return true;
}

export const clearAllKeys = clearKey;
