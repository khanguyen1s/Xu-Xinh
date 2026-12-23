# Nguồn tham khảo của Xu Xinh

**Ngày đối chiếu 23/12/2026.** Danh mục này liên kết tám bài học và các tính năng của Xu Xinh với tài liệu nhóm đã sử dụng. Số trang tính từ trang đầu của từng file PDF, kể cả bìa. Các file nằm trong `Bài chính/Tai-lieu-tham-khao/` trên Drive của nhóm. Bảng cuối ghi đúng tên file trong thư mục con `Bài học/`.

## Khảo sát khẩu vị chi tiêu

| Nguồn | Vị trí đối chiếu | Nội dung dùng trong báo cáo |
| --- | --- | --- |
| Dinesh Kumar và cộng sự (2026). [SpendWise: An AI-Powered Personal and Group Expense Management System for Students](https://doi.org/10.55041/IJSREM63052). IJSREM, 10(5). | `SpendWise An AI-Powered Personal and Group Expense Management.pdf`, tr. 3 và 6 | Ba hồ sơ Saver, Balanced Spender, Impulsive Spender. Xu Xinh đặt tên tương ứng là Tiết kiệm, Cân bằng và Thoải mái. SpendWise dựa vào hành vi giao dịch để phân nhóm. |
| Vũ Thị Mai và cộng sự (2021). *Tác động của hiểu biết tài chính đến hành vi quản lý tài chính cá nhân của sinh viên*, số 290(2), tháng 8/2021. | `Tài liệu câu hỏi/146-Bài xuất bản-19520-1-10-20250722.pdf`, tr. 4 của PDF (tr. 74 của bài báo) | Thang đo 5 mức và các hành vi như ghi chép chi tiêu, lập kế hoạch, đặt hạn mức. Bài báo cho biết nhóm tác giả đã điều chỉnh thang đo của Xiao và Dew (2011). |

**Chờ đối chiếu thang đo gốc.** [Bộ câu hỏi](../src/data/surveyQuestions.ts) và [hàm tính điểm](../src/services/tasteService.ts) của Xu Xinh dùng 8 câu, đảo điểm 4 câu theo công thức `6 − câu trả lời` và chia tổng điểm thành 8–18, 19–29, 30–40. Hai tài liệu trên chưa xác nhận bộ câu hỏi và các ngưỡng này. Khi viết báo cáo, hãy trình bày chúng là quy ước triển khai của nhóm.

## Phương pháp chia ngân sách

| Phương pháp | Nguồn và trang đã đối chiếu | Cách áp dụng trong Xu Xinh |
| --- | --- | --- |
| 50/30/20 | Bookey, bản tóm tắt *All Your Worth*, `All Your Worth.pdf`, tr. 2, 7, 10. Xem thêm VIB [B16](#tai-lieu), tr. 3, mục 2.6. | 50% nhu cầu thiết yếu, 30% mong muốn, 20% tiết kiệm. [Bài học](../src/data/lessons.ts) gộp trả nợ vào phần 20%. File Bookey là bản tóm tắt, không dùng số trang này để trích sách gốc. |
| 6 chiếc lọ | HDBank [B05](#tai-lieu), tr. 2. Đối chiếu thêm MoMo, MSB, Techcombank và VPBank trong bảng dưới. | 55% thiết yếu, 10% tiết kiệm dài hạn, 10% giáo dục, 10% hưởng thụ, 10% đầu tư và 5% cho đi. |

Trong [mã phân bổ](../src/services/budgetPlans.ts), nhóm tự chọn trọng số chia nhỏ cho từng danh mục. Mẫu 50/30/20 mặc định đưa 20% vào Tiết kiệm & Đầu tư. Mẫu 6 chiếc lọ gộp tiết kiệm dài hạn và đầu tư vào cùng danh mục, còn khoản cho đi thuộc Khác. Đây là cách ánh xạ của Xu Xinh. Khi các tài liệu mô tả tỷ lệ khác nhau, nhóm dùng bảng tỷ lệ của HDBank ở trang 2.

## Nguồn theo từng bài học

Mã B01–B19 dẫn tới [danh mục PDF](#tai-lieu). Bài 50/30/20 nằm trong [lessons.ts](../src/data/lessons.ts). Bảy bài còn lại nằm trong [driveLessons.ts](../src/data/driveLessons.ts). Mỗi bài mới dùng một file Word trong `Bài chính/Data/` và một bản thu cùng tên trong `Bài chính/Audio/`. Bản thu phục vụ việc nghe lại bài học.

| Bài học | Nguồn | Nội dung đối chiếu |
| --- | --- | --- |
| Quy tắc 50/30/20 | Bookey, B16 | Ba phần ngân sách và tỷ lệ phân bổ |
| Năng lực tài chính và 5 kênh đầu tư cho sinh viên | B10, B03 | Khung năng lực tài chính và các kênh đầu tư được ACB giới thiệu |
| Đo lường và quản lý tài chính cá nhân | B10, B04, B09 | Kiến thức, hành vi, thái độ và các bước quản lý tiền |
| Năng lực tài chính theo chuẩn OECD 2016 và 2022 | B10, B11 | Phân biệt kết quả khảo sát năm 2016 với công cụ đo lường năm 2022 |
| Quản lý chi tiêu bằng ví điện tử và thẻ | B19, B16 | Ví điện tử, thanh toán và quản lý chi tiêu bằng thẻ |
| Quản lý chi tiêu và tài chính cá nhân | B07, B18, B15, B04, B02 | Ghi chép, lập kế hoạch và kiểm soát chi tiêu |
| Tiết kiệm thông minh và quản lý chi tiêu | B01, B14, B15 | Thói quen tiết kiệm và lập kế hoạch theo tháng cho sinh viên |
| Quy tắc 6 chiếc lọ | B02, B05, B06, B08, B12, B17 | So sánh cách đặt tên, mục đích và tỷ lệ của các quỹ |

<a id="tai-lieu"></a>

## Danh mục tài liệu bài học

Các trang dưới đây đã được mở để đối chiếu nội dung ghi ở từng dòng. B13 là tài liệu đọc thêm. Với các bản chụp trang web, tên file giúp tìm lại đúng phiên bản nhóm lưu trên Drive.

| Mã | Tên file PDF | Trang | Nội dung đã đối chiếu |
| --- | --- | --- | --- |
| B01 | ACB - 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão.pdf | 1 | Tiết kiệm chủ động và thời điểm bắt đầu tích lũy |
| B02 | ACB - 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết.pdf | 1 | Lợi ích của việc quản lý chi tiêu cá nhân |
| B03 | ACB - 5 kênh đầu tư tài chính hiệu quả cho sinh viên.pdf | 1 | Đầu tư khi còn là sinh viên và tiêu chí chọn kênh đầu tư |
| B04 | ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất.pdf | 1–2 | Xác định thu nhập, chi thiết yếu và phân bổ theo mục tiêu |
| B05 | HDBank - Quy tắc 6 chiếc lọ.pdf | 1–2 | Tên và tỷ lệ của cả sáu lọ. Dùng tỷ lệ ở đầu trang 2 để tính lại số tiền minh họa |
| B06 | MoMo - Quy tắc 6 chiếc lọ.pdf | 1–2 | Khái niệm sáu lọ, quỹ sinh hoạt, đầu tư và dự phòng |
| B07 | MoMo - Quản lý chi tiêu cá nhân là gì - Bí quyết giúp bạn.pdf | 1 | Khái niệm quản lý chi tiêu cá nhân và lý do cần lập kế hoạch |
| B08 | MSB - Quy tắc 6 chiếc lọ.pdf | 1–2 | Quỹ thiết yếu, tiết kiệm dài hạn và giáo dục |
| B09 | MSB - Xu hướng quản lý tài chính cá nhân.pdf | 1 | Mở đầu bài về 10 nguyên tắc quản lý tài chính. Chỉ trích phần đã đọc được |
| B10 | OECD (2016) - Khảo sát năng lực tài chính của người lớn.pdf | 3, 5 | [OECD/INFE International Survey of Adult Financial Literacy Competencies](https://doi.org/10.1787/28b3a9c1-en) (2016). Khảo sát kiến thức, hành vi và thái độ |
| B11 | OECD (2022) - Bộ công cụ đo lường tài chính và tài chính toàn diện.pdf | 1, 46 | [OECD/INFE Toolkit for Measuring Financial Literacy and Financial Inclusion 2022](https://doi.org/10.1787/cbc4114f-en). Cách tính điểm kiến thức, hành vi và năng lực tài chính số |
| B12 | Techcombank - 6 chiếc lọ tài chính cá nhân.pdf | 1 | Khái niệm và mục đích phân chia tiền vào sáu lọ |
| B13 | Techcombank - Lập kế hoạch chi tiêu cá nhân.pdf | 1 | Đọc thêm về lập kế hoạch chi tiêu cá nhân |
| B14 | ULIS - 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng.pdf | 1 | Lập danh sách mua sắm và rèn thói quen chi tiêu. Bản lưu trên trang ULIS |
| B15 | VIB - Quản lý chi tiêu cho sinh viên.pdf | 1 | Lý do sinh viên cần theo dõi thu chi |
| B16 | VIB - Sử dụng thẻ quản lý chi tiêu.pdf | 1, 3 | Kiểm soát chi tiêu và các phương pháp phân bổ. Mục 2.6 giới thiệu 50/30/20 |
| B17 | VPBank - Quy tắc 6 chiếc lọ.pdf | 1–2 | Sơ đồ sáu lọ ở trang 1. Phần chữ về tỷ lệ đầu tư ở trang 2 khác sơ đồ, không dùng để tính mẫu |
| B18 | VPBank - Quản lý chi tiêu cá nhân.pdf | 1 | Các phương pháp quản lý chi tiêu cá nhân |
| B19 | ví điện tử.pdf | 1 | Bài “Sử dụng dịch vụ ví điện tử thanh toán linh hoạt và an toàn”, ngày 18/06/2025. Phần giới thiệu ví điện tử |

## Phông chữ

The Be Vietnam Pro Project Authors (2021). [Giấy phép SIL Open Font License 1.1 của Be Vietnam Pro](https://raw.githubusercontent.com/google/fonts/main/ofl/bevietnampro/OFL.txt). Xu Xinh lưu các tệp WOFF2 cho bộ ký tự Latin và tiếng Việt trong [public/fonts](../public/fonts/). Khi phân phối kèm phông chữ, cần đính kèm thông báo bản quyền và nội dung giấy phép theo điều kiện số 2.
