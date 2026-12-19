// Nơi duy nhất đọc/ghi API key vào storage (Security.md bước 2,
// Plan.md §6): mặc định sessionStorage, chỉ vào localStorage khi người
// dùng chọn "Ghi nhớ". Key không được đưa vào file sao lưu, URL hay log.

const GEMINI_KEY_NAME = "xuxinh.geminiKey";
const GROQ_KEY_NAME = "xuxinh.groqKey";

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

// Gemini (key chính)
export const getKey = () => getStoredKey(GEMINI_KEY_NAME);

export function saveKey(key: string, remember: boolean) {
  saveStoredKey(GEMINI_KEY_NAME, key, remember);
}

export function clearKey() {
  clearStoredKey(GEMINI_KEY_NAME);
}

export const hasKey = () => getKey() !== null;
export const isKeyRemembered = () => isRememberedKey(GEMINI_KEY_NAME);

// Groq (dự phòng tùy chọn, tên lưu riêng)
export const getGroqKey = () => getStoredKey(GROQ_KEY_NAME);

export function saveGroqKey(key: string, remember: boolean) {
  saveStoredKey(GROQ_KEY_NAME, key, remember);
}

export function clearGroqKey() {
  clearStoredKey(GROQ_KEY_NAME);
}

export const hasGroqKey = () => getGroqKey() !== null;
export const isGroqKeyRemembered = () => isRememberedKey(GROQ_KEY_NAME);

export function clearAllKeys() {
  clearKey();
  clearGroqKey();
}
