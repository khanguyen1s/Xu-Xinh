// Tùy chọn bật/tắt gợi ý nhóm bằng AI (Gemini) ở trang Cài đặt. Chỉ lưu đúng
// một cờ boolean trong localStorage — không chứa API key hay dữ liệu chi tiêu.
// Mặc định bật khi chưa từng lưu (hoặc storage bị chặn) để giữ nguyên hành vi
// phân loại cũ.

const AI_SUGGESTIONS_KEY = "xuxinh.useAiSuggestions";

export function getAiSuggestionsEnabled(): boolean {
  try {
    return localStorage.getItem(AI_SUGGESTIONS_KEY) !== "false";
  } catch {
    return true;
  }
}

export function setAiSuggestionsEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(AI_SUGGESTIONS_KEY, String(enabled));
  } catch {
    // Bỏ qua: storage không khả dụng thì lần sau vẫn coi như mặc định bật
  }
}
