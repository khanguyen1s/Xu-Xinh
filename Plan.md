# Xu Xinh – Kế hoạch demo

**Tên sản phẩm:** Xu Xinh

**Đề tài:** Ứng dụng AI trong xây dựng Website quản lý chi tiêu và giáo dục tài chính cho sinh viên

**Nhóm:** 4 người · **Thời gian:** 18/12/2026 – 14/01/2027

## 1. Mục tiêu và phạm vi

Luồng demo chính: **khảo sát khẩu vị chi tiêu → nhập khoản chi → phân loại → dự báo, cảnh báo → gợi ý bài học**.

Chưa làm: backend, đăng nhập, liên kết ngân hàng, app di động, quét hóa đơn, AI tự suy ra khẩu vị.

## 2. Công nghệ

| Hạng mục               | Lựa chọn                                     |
| ---------------------- | -------------------------------------------- |
| Giao diện              | React, Vite, TypeScript                      |
| Lưu dữ liệu            | IndexedDB (Dexie)                            |
| AI chính               | Gemini `gemini-3.5-flash-lite`               |
| AI dự phòng (tùy chọn) | Groq `openai/gpt-oss-20b`                    |
| Dự phòng cuối          | Quy tắc từ khóa                              |
| Biểu đồ                | Recharts                                     |
| Thư viện khác          | react-router, dexie-react-hooks, zod, vitest |
| Quản lý mã, triển khai | GitHub; Vercel hoặc GitHub Pages             |

Hạn mức và tên model có thể thay đổi, cần kiểm tra lại trước khi chạy thử nghiệm.

## 3. Các phần của website

| Phần             | Nội dung                                             | Phụ trách |
| ---------------- | ---------------------------------------------------- | --------- |
| Khảo sát khẩu vị | 8 câu hỏi, có thể bỏ qua hoặc làm lại                | D, B, C   |
| Tổng quan        | Tổng chi, biểu đồ theo nhóm, dự báo, cảnh báo        | B, C      |
| Khoản chi        | Thêm, sửa, xóa, sửa nhóm đã phân loại                | B, A      |
| Ngân sách        | Hạn mức tháng, khoản cố định                         | B, C      |
| Bài học          | 10–15 bài, gợi ý theo khẩu vị và nhóm vượt ngân sách | D, B      |
| Cài đặt          | API key, xuất/nhập file sao lưu                      | A         |

## 4. Khẩu vị chi tiêu

| Khẩu vị   | Gợi ý tiết kiệm | Cảnh báo khi đã dùng | Bài học ưu tiên             |
| --------- | --------------- | -------------------- | --------------------------- |
| Tiết kiệm | 30%             | 90% ngân sách        | Đặt mục tiêu tích lũy       |
| Cân bằng  | 20%             | 80% ngân sách        | Quy tắc 50/30/20            |
| Thoải mái | 10%             | 70% ngân sách        | Kiểm soát chi tiêu bốc đồng |

Người bỏ qua khảo sát dùng mức Cân bằng. Các con số là mức đề xuất cho demo, cần tìm tài liệu để biện luận.

### Khung phân loại: 3 kiểu của SpendWise

| Kiểu trong SpendWise | Hiển thị trên web | Mã         |
| -------------------- | ----------------- | ---------- |
| Saver                | Tiết kiệm         | `saving`   |
| Balanced Spender     | Cân bằng          | `balanced` |
| Impulsive Spender    | Thoải mái         | `relaxed`  |

### Câu hỏi chấm điểm

8 câu, điều chỉnh từ thang đo gốc. Thang chung: 1 = không bao giờ, 5 = luôn luôn.

**Bốc đồng (tính điểm thuận)**

1. Tôi mua ngay món mình thích.
2. Để theo kịp bạn bè, tôi chi cả khi không đủ khả năng.
3. Tôi lấy việc mua sắm làm phần thưởng cho bản thân.
4. Tôi chi nhiều hơn số tiền mình có trong tháng.

**Kỷ luật (đảo điểm = 6 − điểm chọn)**

5. Tôi lập ngân sách trước mỗi tháng.
6. Tôi chi đúng theo mức đã đặt ra.
7. Tôi để dành một phần tiền hàng tháng.
8. Tôi theo dõi các khoản chi của mình.

Tổng 8–18: Tiết kiệm; 19–29: Cân bằng; 30–40: Thoải mái.

### Lưu ý

- Ngưỡng điểm là đề xuất cho demo, chưa được kiểm định. Cho vài sinh viên làm thử; nếu đủ mẫu thì tính Cronbach’s alpha.
- Ngưỡng SpendWise (tiết kiệm < 12%, chi tùy ý > 45%) cần dữ liệu lịch sử và thu nhập mà database chưa có: để vào hướng phát triển.
- β = 0,170 là mức tác động tới kỹ năng quản lý tài chính, không phải ngưỡng phân loại.
- 50/30/20 dùng để đánh giá ngân sách; các kiểu chi tiêu cảm xúc dùng để viết bài học.
- Cần mở từng nguồn gốc để đối chiếu trước khi đưa vào báo cáo.

## 5. Logic chính

### Phân loại khoản chi

| Cấp 1         | Cấp 2 (AI phân vào cấp này)                                              |
| ------------- | ------------------------------------------------------------------------ |
| Thiết yếu     | Nhà ở & Tiện ích; Ăn uống & Nhu yếu phẩm; Di chuyển; Sức khỏe            |
| Học tập       | Học tập                                                                  |
| Linh hoạt     | Giải trí & Giao lưu; Gói đăng ký & Dịch vụ số; Mua sắm & Phát sinh; Khác |
| Nợ & Tích lũy | Thanh toán nợ / Trả sau; Tiết kiệm & Đầu tư                              |

Quy ước:

- Nước uống hàng ngày thuộc Ăn uống; cà phê, trà sữa thuộc Giải trí & Giao lưu.
- Cấp 1 do web suy ra từ cấp 2.
- Tiết kiệm & Đầu tư và Thanh toán nợ không cộng vào tổng chi hay dự báo. Khoản mua trả sau được ghi ngay lúc mua.
- Cố định hay linh hoạt đánh dấu theo từng khoản (`isFixed`).

1. Dùng nhóm người dùng đã sửa cho mô tả giống hệt (nếu có).
2. Gọi Gemini, chờ tối đa 3–5 giây.
3. Nếu lỗi, thử Groq (tùy chọn).
4. Nếu vẫn lỗi hoặc không có API key, dùng quy tắc từ khóa.
5. Không khớp thì xếp vào "Khác".

AI bị coi là thất bại khi: lỗi mạng, quá thời gian, lỗi 429 hoặc lỗi máy chủ, key sai, kết quả không đúng JSON, hoặc nhóm trả về không có trong danh sách.

### Cấu trúc một khoản chi

`id`, `description`, `amount`, `date`, `category`, `source` (`ai` / `rule` / `user`), `isFixed`

### Dự báo

`Dự báo cả tháng = khoản cố định + (chi linh hoạt đã dùng / số ngày đã qua) × số ngày trong tháng`

Khoản cố định và khoản linh hoạt được tính riêng. Đây là phép thống kê, không phải mô hình AI tự huấn luyện.

### Database (IndexedDB)

| Bảng          | Nội dung                                                 |
| ------------- | -------------------------------------------------------- |
| `expenses`    | Các khoản chi                                            |
| `budgets`     | `month`, `total`, `categoryLimits`                       |
| `corrections` | Mô tả → nhóm người dùng đã sửa (tắt khi đo độ chính xác) |
| `profile`     | Câu trả lời và khẩu vị chi tiêu                          |

## 6. API key và bảo mật

- Người dùng tự nhập key; không có key thì web vẫn chạy.
- Mặc định lưu trong `sessionStorage`; chỉ lưu `localStorage` khi chọn "Ghi nhớ". Luôn có nút xóa.
- Không đưa key vào file sao lưu, URL hay log.
- Thêm Content Security Policy; không chèn script bên thứ ba; không dùng `dangerouslySetInnerHTML`.
- Chỉ gửi mô tả khoản chi cho AI, loại bỏ thông tin cá nhân. Gói miễn phí có thể dùng dữ liệu để huấn luyện.
- Giới hạn: web không tự chống được tiện ích độc hại hoặc máy nhiễm mã độc.

## 7. Phân công

| Thành viên                  | Phụ trách                                     | Sản phẩm bàn giao                                                     |
| --------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| **A** (code vững nhất): Tài | Khung dự án, lưu trữ, AI, bảo mật, triển khai | Database, service phân loại, trang cài đặt, bản chạy online           |
| **B**: Quân                 | Giao diện và biểu đồ                          | Các màn hình, bản hiển thị trên điện thoại                            |
| **C**: Khánh                | Quy tắc, dữ liệu, dự báo, kiểm thử            | Từ điển từ khóa, dữ liệu gắn nhãn, hàm chấm khẩu vị, dự báo, cảnh báo |
| **D**: Kha                  | Nội dung, khảo sát, báo cáo                   | Bài học, câu hỏi khẩu vị, phiếu SUS, báo cáo, slide                   |

## 8. Tiến độ

| Hạn   | A                               | B                                | C                           | D                                   |
| ----- | ------------------------------- | -------------------------------- | --------------------------- | ----------------------------------- |
| 24/12 | Khung dự án, database           | Vẽ màn hình, form nhập chi       | Từ điển từ khóa             | Câu hỏi và thang điểm khẩu vị       |
| 31/12 | Phân loại AI, lưu hồ sơ khẩu vị | Biểu đồ, ngân sách, khảo sát     | Gắn nhãn 200–300 khoản chi  | 10–15 bài học                       |
| 07/01 | Cài đặt, bảo mật, bản online    | Màn hình bài học, ghép giao diện | Dự báo, cảnh báo, gợi ý bài | Phiếu SUS, bản nháp báo cáo         |
| 14/01 | Sửa lỗi                         | Video demo dự phòng              | Đo và so sánh kết quả       | Khảo sát, hoàn thiện báo cáo, slide |

Sau 07/01 ngừng thêm chức năng. Ngày đầu, A và C thống nhất danh sách nhóm và cấu trúc dữ liệu.

## 9. Đánh giá cho báo cáo

- **Phân loại:** chạy riêng AI và quy tắc trên cùng 200–300 khoản chi; đo độ chính xác, tốc độ, chi phí. Ghi tên model và ngày chạy.
- **Dự báo:** so dự báo giữa tháng với tổng chi thực tế; nếu dùng dữ liệu giả lập phải ghi rõ.
- **Trải nghiệm:** 20–30 sinh viên, thang SUS (khác với khảo sát khẩu vị trong web).

## 10. Rủi ro

| Rủi ro                      | Cách xử lý                                |
| --------------------------- | ----------------------------------------- |
| Hết hạn mức hoặc mất mạng   | Tự chuyển sang quy tắc; có video dự phòng |
| Người dùng không có API key | Đo AI bằng key của nhóm trên dữ liệu mẫu  |
| Mất dữ liệu trình duyệt     | Xuất/nhập file JSON                       |
| Trễ tiến độ                 | Bỏ Groq trước, giữ luồng demo chính       |

## 11. Việc cần làm thêm và hướng phát triển

- Bổ sung danh mục tài liệu đầy đủ cho cách phân nhóm và đối chiếu từng trích dẫn.
- Hướng phát triển: nhắc lịch thanh toán hóa đơn, AI suy ra khẩu vị từ lịch sử chi tiêu.
- Tuỳ biến màu chip nhóm chi tiêu: cho người dùng chọn màu vòng tròn icon cho từng nhóm ngay tại thẻ "Nhóm chi tiêu" trong Cài đặt (hiện đang hiển thị 11 màu pastel mặc định theo nhóm; lựa chọn của người dùng sẽ ghi đè màu mặc định và áp đồng bộ cho các dòng Khoản chi/Ngân sách/Tổng quan).
- Linh vật Xu: bổ sung hiệu ứng chớp mắt chu kỳ 4 giây cho các trạng thái trống (file SVG hiện tại là tĩnh, chưa có hook vào mắt).
