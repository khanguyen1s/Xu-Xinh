<img src="public/logo/logo-ngang.png" alt="Xu Xinh" width="280" />

# Xu Xinh — Chi tiêu thông minh

Xu Xinh là web quản lý chi tiêu kèm giáo dục tài chính cho sinh viên: khảo sát khẩu vị chi tiêu, ghi khoản chi, phân loại tự động, đặt ngân sách, xem tổng quan và đọc bài học gợi ý theo thói quen. Dữ liệu nằm ngay trong trình duyệt (IndexedDB), không backend, không đăng nhập, không đồng bộ lên máy chủ. AI chỉ hỗ trợ phân loại khoản chi; khi không có API key hoặc mất mạng, web vẫn chạy bằng quy tắc từ khóa.

## Tính năng

| Phần               | Trạng thái                                    | Ghi chú                                                                                           |
| ------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Khảo sát khẩu vị   | Đã có                                         | Trả lời 8 câu hoặc bỏ qua để tự chọn Tiết kiệm, Cân bằng hay Thoải mái. Đổi mức trong Cài đặt. |
| Quản lý khoản chi  | Đã có                                         | Thêm/sửa/xoá, phân loại 3 tầng: sửa của người dùng → Gemini → từ điển từ khóa (Groq đã bỏ)        |
| Ngân sách          | Đã có                                         | Hạn mức theo tháng và theo từng nhóm cấp 2, đánh dấu khoản cố định                                |
| Tổng quan          | Đã có                                         | Tổng chi, biểu đồ theo nhóm (Recharts), dự báo cuối tháng, cảnh báo ngưỡng                        |
| Bài học            | Đã có                                         | Hiện có 1 bài mẫu "Quy tắc 50/30/20"; 10–15 bài còn lại chờ thành viên D bổ sung vào seam bài học |
| Cài đặt và sao lưu | Đã có                                         | Đổi khẩu vị, bật hoặc tắt Gemini, xuất và nhập bản sao lưu JSON, xoá toàn bộ dữ liệu.           |

## Chạy thử

Cần Node.js (khuyến nghị bản LTS) và npm.

```bash
npm install
npm run dev
```

| Lệnh              | Việc làm                                     |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Chạy dev server của Vite kèm hot reload      |
| `npm run build`   | Kiểm tra TypeScript rồi build bản production |
| `npm run preview` | Xem thử bản đã build                         |
| `npm test`        | Chạy toàn bộ test bằng Vitest                |
| `npm run lint`    | Chạy ESLint cho toàn repo                    |

## Dữ liệu và AI

- **Lưu trữ cục bộ:** IndexedDB qua Dexie, schema v2 gồm `expenses`, `budgets`, `corrections`, `profile`, `lessonProgress`. Mỗi trình duyệt một bộ dữ liệu riêng — không backend, không đăng nhập, không đồng bộ giữa thiết bị.
- **Khẩu vị chi tiêu** — Chọn **Bỏ qua** ở đầu hoặc giữa khảo sát để tự chọn một trong ba mức. Bạn có thể đổi mức ở **Cài đặt → Khẩu vị chi tiêu**. Xu Xinh giữ lại câu trả lời khi đổi mức trong Cài đặt và cập nhật gợi ý tiết kiệm, ngưỡng cảnh báo cùng bài học.
- **Gemini API key** — Sau khi tự chọn khẩu vị, bạn có thể nhập khóa hoặc chọn **Bỏ qua** để tiếp tục. Bạn cũng có thể bật hoặc tắt Gemini trong **Cài đặt**. Mặc định, khóa được giữ tạm trong `sessionStorage` của thẻ hiện tại và vẫn dùng được khi tải lại trang. Chỉ khi bật **Ghi nhớ trên thiết bị này**, Xu Xinh mới lưu khóa vào `localStorage`. Tắt ghi nhớ trong **Cài đặt** để chuyển khóa đang dùng về bộ nhớ tạm. Xu Xinh không mã hóa khóa, nên hãy khóa màn hình điện thoại và tránh ghi nhớ khóa trên thiết bị dùng chung. Khi bật Gemini, Xu Xinh gửi mô tả khoản chi cho Google để phân loại.
- **Khi không có AI:** không có key, mất mạng, timeout hay kết quả sai định dạng thì web tự chuyển sang quy tắc từ khóa; không khớp gì thì xếp vào "Khác". Khoản chi do người dùng sửa nhóm được ưu tiên trước cả AI.
- **Sao lưu:** file JSON chỉ chứa 5 bảng dữ liệu, **không chứa API key**. File nhập được kiểm tra định dạng và giới hạn 2 MiB trước khi ghi đè dữ liệu hiện có.

## Cấu trúc `src/`

| Thư mục         | Nội dung                                                                        |
| --------------- | ------------------------------------------------------------------------------- |
| `components/ui` | Component trình bày dùng lại: Button, Card, InputField, ExpenseRow, Logo…       |
| `data`          | Dữ liệu tĩnh: từ điển từ khóa, dữ liệu gán nhãn, câu hỏi khảo sát, bài học      |
| `layouts`       | Khung trang dùng chung (`AppShell`: điều hướng và bố cục)                       |
| `pages`         | Mỗi trang một file: Tổng quan, Khoản chi, Ngân sách, Bài học, Khảo sát, Cài đặt |
| `schema`        | Schema zod cho dữ liệu, form và file sao lưu                                    |
| `services`      | Nghiệp vụ: phân loại, ngân sách, dự báo, khảo sát, bài học, API key, sao lưu    |
| `styles`        | Token thiết kế và font: `palette.css`, `theme.css`, `fonts.css`                 |
| `utils`         | Tiện ích nền: `db.ts` (Dexie, danh mục), chuẩn hoá mô tả khoản chi              |

## Thiết kế

- Bộ thiết kế lấy từ Stitch, hiện thực bằng token trong `src/styles/palette.css`, `src/styles/theme.css` và `src/styles/fonts.css`.
- Font **Be Vietnam Pro** tự host dạng woff2 trong `public/fonts/` (subset latin + vietnamese, weight 300–700, `font-display: swap`).
- Icon dùng `lucide-react`.
- Logo và favicon trong `public/logo/` (`logo-ngang.png`, `logo-doc.png`, `coin-*.png`).

## Seam cho thành viên

| Nội dung cần điền                    | File                                                             | Phụ trách |
| ------------------------------------ | ---------------------------------------------------------------- | --------- |
| Câu hỏi khảo sát khẩu vị             | `src/data/surveyQuestions.ts`                                    | D         |
| Từ điển từ khóa và dữ liệu gán nhãn  | `src/data/keywordDictionary.ts`, `src/data/labeledExpenses.json` | C         |
| Nội dung bài học                     | `src/data/lessons.ts`                                            | D         |
| Danh mục nguồn trích dẫn cho báo cáo | `docs/sources.md`                                                | C + D     |

`docs/sources.md` hiện là khung trống: chỉ thêm nguồn **sau khi** đã mở tài liệu kiểm chứng, không điền trước link hay số trang.
