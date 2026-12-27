<img src="public/logo/logo-ngang.png" alt="Xu Xinh" width="280" />

# Xu Xinh — Chi tiêu thông minh

Xu Xinh là web quản lý chi tiêu kèm giáo dục tài chính cho sinh viên: khảo sát khẩu vị chi tiêu, ghi khoản chi, phân loại tự động, đặt ngân sách, xem tổng quan và đọc bài học gợi ý theo thói quen. Dữ liệu nằm ngay trong trình duyệt (IndexedDB), không backend, không đăng nhập, không đồng bộ lên máy chủ. Gemini hỗ trợ phân loại khoản chi và gợi ý bài học. Khi chưa có khóa hoặc mất mạng, Xu Xinh vẫn hoạt động bằng các quy tắc trên thiết bị.

## Tính năng

| Phần               | Trạng thái                                    | Ghi chú                                                                                           |
| ------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Khảo sát khẩu vị   | Đã có                                         | Trả lời 8 câu hoặc bỏ qua để tự chọn Tiết kiệm, Cân bằng hay Thoải mái. Đổi mức trong Cài đặt. |
| Quản lý khoản chi  | Đã có                                         | Thêm/sửa/xoá, phân loại 3 tầng: sửa của người dùng → Gemini → từ điển từ khóa (Groq đã bỏ)        |
| Ngân sách          | Đã có                                         | Hạn mức theo tháng và theo từng nhóm cấp 2, đánh dấu khoản cố định                                |
| Tổng quan          | Đã có                                         | Tổng chi, biểu đồ theo nhóm (Recharts), dự báo cuối tháng, cảnh báo ngưỡng                        |
| Bài học            | Đã có                                         | Gợi ý bài học theo khảo sát, khẩu vị và ngân sách bằng Gemini hoặc thuật toán trên thiết bị. |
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
- **Gemini API key** — Khi chưa có khóa, Xu Xinh sẽ hỏi bạn có muốn bật Gemini sau khi nhấn **Xem kết quả** hoặc tự chọn khẩu vị. Bạn có thể chọn **Bỏ qua** để xem điểm khảo sát hoặc tiếp tục vào ứng dụng. Bạn cũng có thể bật hoặc tắt Gemini trong **Cài đặt**. Mặc định, khóa được giữ tạm trong `sessionStorage` của thẻ hiện tại và vẫn dùng được khi tải lại trang. Chỉ khi bật **Ghi nhớ trên thiết bị này**, Xu Xinh mới lưu khóa vào `localStorage`. Tắt ghi nhớ trong **Cài đặt** để chuyển khóa đang dùng về bộ nhớ tạm. Xu Xinh không mã hóa khóa, nên hãy khóa màn hình điện thoại và tránh ghi nhớ khóa trên thiết bị dùng chung. Khi bật Gemini, Xu Xinh gửi mô tả khoản chi cho Google để phân loại.
- **Kiểm tra lại bài** — 7 bài có 24 câu trắc nghiệm và 11 câu tự luận. Xu Xinh chấm trắc nghiệm trên thiết bị theo đáp án trong bài. Bạn tự đối chiếu phần tự luận với gợi ý sau khi nộp. Phần kiểm tra không dùng AI. Câu trả lời và kết quả được xóa khi làm lại hoặc rời bài.
- **Gợi ý bài học** — Sau khảo sát và trên trang Bài học, Gemini chọn tối đa ba bài trong thư viện, ưu tiên bài chưa học. Mỗi lý do gắn với một câu trả lời cụ thể nếu đã làm đủ khảo sát. Khi bỏ qua, Gemini dùng khẩu vị đã chọn và dữ liệu hiện có. Bạn có thể xem lý do và câu trả lời liên quan trong chi tiết bài học.
- **Dữ liệu gợi ý** — Khi có khóa, Xu Xinh gửi cho Google các lựa chọn trong khảo sát, khẩu vị hiện tại, tần suất và tỷ trọng chi theo nhóm, tỷ lệ chi cố định, tỷ lệ tiết kiệm và mức sử dụng ngân sách tháng này, cùng danh sách bài có thể chọn. Yêu cầu này không chứa số tiền cụ thể, ngày hay mô tả từng khoản. Ứng dụng dùng lại gợi ý trong bộ nhớ tối đa 5 phút nếu dữ liệu và phiên khóa không đổi.
- **Khi không có AI** — Nếu thiếu khóa, lỗi kết nối, quá 10 giây hoặc phản hồi không hợp lệ, Xu Xinh dùng cách chấm điểm bài học theo khẩu vị và các nhóm sắp vượt hoặc đã vượt ngân sách. Khoản chi được phân loại theo từ khóa nếu AI không dùng được. Nhóm do người dùng sửa luôn được ưu tiên.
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

## Đọc tài liệu tham khảo trên máy cá nhân

1. Tạo thư mục `Tai-lieu-tham-khao` cạnh `package.json`.
2. Chép các PDF từ thư mục tài liệu của nhóm vào thẳng thư mục này, giữ nguyên tên tệp theo [danh mục 19 PDF](src/data/lessonReferences.ts). Đặt cả `All Your Worth.pdf` ở cùng cấp với các PDF bài học.
3. Chạy `npm run dev`, mở địa chỉ localhost do Vite hiển thị và chọn **Bài học → Tài liệu tham khảo → Xem PDF**.

Máy chủ Vite chỉ đọc tệp được chọn. Thư mục PDF được Git bỏ qua và nằm ngoài bản build. Bản web triển khai tĩnh không có máy chủ đọc tài liệu cục bộ.
