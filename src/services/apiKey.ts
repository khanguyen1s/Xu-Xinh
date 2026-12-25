// Nơi duy nhất đọc/ghi API key vào storage (Security.md bước 2,
// Plan.md §6): mặc định sessionStorage, chỉ vào localStorage khi người
// dùng chọn "Ghi nhớ trên máy" (remember = true). Key không được đưa vào
// file sao lưu, URL hay log.

const GEMINI_KEY_NAME = "xuxinh.geminiKey";

function getStoredKey(name: string): string | null {
  try {
    return sessionStorage.getItem(name) ?? localStorage.getItem(name);
  } catch {
    return null;
  }
}

// Luôn cố xoá ở cả hai kho, kể cả khi một kho ném lỗi. Trả về false nếu
// trình duyệt chặn xoá ở ít nhất một kho để nơi gọi báo cho người dùng.
function clearStoredKey(name: string): boolean {
  let cleared = true;
  try {
    sessionStorage.removeItem(name);
  } catch {
    cleared = false;
  }
  try {
    localStorage.removeItem(name);
  } catch {
    cleared = false;
  }
  return cleared;
}

function saveStoredKey(name: string, key: string, remember: boolean): boolean {
  const trimmed = key.trim();
  const cleared = clearStoredKey(name);
  if (!trimmed) return cleared;
  try {
    (remember ? localStorage : sessionStorage).setItem(name, trimmed);
  } catch {
    // Bỏ qua: storage không khả dụng thì lần sau coi như chưa lưu key
  }
  return cleared;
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

// remember mặc định false (chỉ sessionStorage) để lời gọi saveKey(key) của
// SettingsPage hiện tại vẫn biên dịch trong lúc chờ đợt làm lại Settings.
export function saveKey(key: string, remember = false): boolean {
  return saveStoredKey(GEMINI_KEY_NAME, key, remember);
}

export function clearKey(): boolean {
  return clearStoredKey(GEMINI_KEY_NAME);
}

export const hasKey = () => getKey() !== null;
export const isKeyRemembered = () => isRememberedKey(GEMINI_KEY_NAME);

export function clearAllKeys(): boolean {
  return clearKey();
}

// TƯƠNG THÍCH TẠM THỜI — SettingsPage hiện tại vẫn gọi hasLegacyKey() để
// hiển thị cảnh báo "khoá cũ không dùng". Với cơ chế lưu đã khôi phục, mọi
// khoá nằm trong storage đều là khoá đang dùng, nên hàm này chỉ báo "có khoá
// đã lưu trong storage hay không". Gỡ export này cùng cảnh báo khi làm lại
// SettingsPage/Welcome.
export function hasLegacyKey() {
  return getKey() !== null;
}
