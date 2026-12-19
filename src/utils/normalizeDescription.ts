// Chuẩn hóa mô tả khoản chi thành khóa tra cứu bảng corrections (Plan.md §5).
// Mạnh tay hơn khớp từ khóa: bỏ dấu tiếng Việt (kể cả đ -> d), bỏ dấu câu,
// gộp mọi khoảng trắng (kể cả NBSP) để "  Bún  Bò ", "bun bo" và "BÚN-BÒ!!"
// cùng trỏ về một khóa. Hàm thuần, tất định, không phụ thuộc locale.
export function normalizeDescriptionKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}
