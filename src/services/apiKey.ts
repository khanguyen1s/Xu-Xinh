// Nơi duy nhất đọc/ghi API key vào storage (Security.md bước 2,
// Plan.md §6): mặc định sessionStorage, chỉ vào localStorage khi người
// dùng chọn "Ghi nhớ". Key không được đưa vào file sao lưu, URL hay log.
// Vòng này Gemini là nhà cung cấp AI duy nhất — Groq đã bị loại bỏ
// theo quyết định dự án.

const GEMINI_KEY_NAME = "xuxinh.geminiKey";

function getStoredKey(name: string): string | null {
  try {
    return sessionStorage.getItem(name) ?? localStorage.getItem(name);
  } catch {
    return null;
  }
}

function clearStoredKey(name: string) {
  try {
    sessionStorage.removeItem(name);
  } catch {
    // Bỏ qua: storage không khả dụng (chế độ riêng tư...)
  }
  try {
    localStorage.removeItem(name);
  } catch {
    // Như trên
  }
}

function saveStoredKey(name: string, key: string, remember: boolean) {
  const trimmed = key.trim();
  clearStoredKey(name);
  if (!trimmed) return;
  try {
    (remember ? localStorage : sessionStorage).setItem(name, trimmed);
  } catch {
    // Bỏ qua: storage không khả dụng thì lần sau coi như chưa lưu key
  }
}

function isRememberedKey(name: string): boolean {
  try {
    return localStorage.getItem(name) !== null;
  } catch {
    return false;
  }
}

// Gemini — key chính (và là nhà cung cấp AI duy nhất của vòng này)
export const getKey = () => getStoredKey(GEMINI_KEY_NAME);

export function saveKey(key: string, remember: boolean) {
  saveStoredKey(GEMINI_KEY_NAME, key, remember);
}

export function clearKey() {
  clearStoredKey(GEMINI_KEY_NAME);
}

export const hasKey = () => getKey() !== null;
export const isKeyRemembered = () => isRememberedKey(GEMINI_KEY_NAME);

export function clearAllKeys() {
  clearKey();
}
