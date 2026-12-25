import type { QuizQuestion } from "../services/lessonQuiz.ts";
import type { Lesson, LessonBlock } from "../services/lessonService.ts";

type Source = Omit<Lesson, "sections"> & {
  sections: (
    | { heading: string; blocks: LessonBlock[] }
    | { heading: string; quiz: QuizQuestion[] }
  )[];
};
const sources: Source[] = [
  {
    id: "bai-hoc-nang-luc-tai-chinh-oecd-va-dau-tu-sinh-vien-acb",
    title: "Năng lực tài chính và 5 kênh đầu tư cho sinh viên",
    sourceTitle:
      "Năng lực Tài chính Người lớn (OECD 2016) và 5 Kênh Đầu tư Tài chính Hiệu quả cho Sinh viên (ACB)",
    source:
      "Tài liệu nguồn: (1) OECD (2016) - Khảo sát năng lực tài chính của người lớn.pdf; (2) ACB - 5 kênh đầu tư tài chính hiệu quả cho sinh viên.pdf.",
    topic: "Đầu tư",
    summary:
      "Tìm hiểu cách OECD đánh giá năng lực tài chính và so sánh năm kênh đầu tư dành cho sinh viên.",
    minutes: 14,
    audio:
      "/audio/lessons/bai-hoc-nang-luc-tai-chinh-oecd-va-dau-tu-sinh-vien-acb.m4a",
    audioSeconds: 1057,
    tasteTags: ["saving"],
    categoryTags: ["Tiết kiệm & Đầu tư"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Sau khi hoàn thành bài học này, người học sẽ nắm vững các nội dung cốt lõi về đo lường năng lực tài chính quốc tế và thực hành đầu tư cho giới trẻ:",
          },
          {
            kind: "bullet",
            text: "Hiểu khung đánh giá năng lực tài chính (Financial Literacy) của OECD/INFE (2016) gồm 3 thành phần: Kiến thức, Hành vi và Thái độ tài chính cùng các chỉ số Tài chính toàn diện (Financial Inclusion).",
          },
          {
            kind: "bullet",
            text: "Nắm được công thức tính điểm, ngưỡng mục tiêu tối thiểu (minimum target score) và các khoảng trống năng lực tài chính phổ biến (lãi kép, đa dạng hóa rủi ro, lập ngân sách, chênh lệch giới).",
          },
          {
            kind: "bullet",
            text: "Xác định đúng khái niệm đầu tư tài chính và 4 lý do cốt lõi để sinh viên, giới trẻ cân nhắc tham gia đầu tư sớm.",
          },
          {
            kind: "bullet",
            text: "Phân biệt được đặc điểm và mục đích của 5 kênh đầu tư tài chính phù hợp cho sinh viên theo gợi ý của ACB cùng các nguyên tắc quản trị rủi ro và kiểm soát cảm xúc.",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Khung khảo sát năng lực tài chính OECD/INFE (2016) và 3 trụ cột G20",
          },
          {
            kind: "text",
            text: "Ở cấp độ chính sách cao nhất, các nhà lãnh đạo G20 công nhận 3 yếu tố thiết yếu để trao quyền tài chính cho cá nhân và giữ ổn định hệ thống tài chính (Nguồn: OECD 2016): Tài chính toàn diện sáng tạo (Innovative Financial Inclusion, 2010), Bảo vệ người tiêu dùng tài chính (Financial Consumer Protection, 2011) và Chiến lược quốc gia về Giáo dục tài chính (National Strategies for Financial Education, 2012).",
          },
          {
            kind: "text",
            text: "Khảo sát năm 2016 sử dụng bộ công cụ OECD/INFE toolkit (cập nhật năm 2015, tiếp nối nghiên cứu thí điểm năm 2010 và bổ trợ cho đánh giá PISA 2012 ở học sinh 15 tuổi) tại 30 quốc gia và nền kinh tế (bao gồm 17 quốc gia OECD) thuộc châu Phi, châu Á, châu Âu, châu Úc (Australasia), Bắc Mỹ và Nam Mỹ (Nguồn: OECD 2016).",
          },
          {
            kind: "sub",
            text: "2.2. Ba thành phần năng lực tài chính và công thức tính điểm (OECD 2016)",
          },
          {
            kind: "text",
            text: "OECD định nghĩa Năng lực tài chính tổng thể (Overall Financial Literacy) là sự kết hợp của 3 thành phần đo lường ở cấp độ cá nhân trên tổng thang 21 điểm (tối thiểu 1, tối đa 21; trong đó hành vi chiếm tỷ trọng lớn nhất vì phúc lợi tài chính đến từ hành vi tích cực) (Nguồn: OECD 2016):",
          },
          {
            kind: "table",
            rows: [
              [
                "Công thức tính Tổng điểm Năng lực Tài chính (OECD/INFE 2015 Toolkit)\nTổng điểm năng lực tài chính (thang 1–21):  S_total = S_knowledge (tối đa 7) + S_behaviour (tối đa 9) + S_attitude (thang 1–5)\nChuẩn hóa về thang 100 để báo cáo:  S_100 = S_total × (100 / 21)\nĐiểm Thái độ tài chính (S_attitude):  S_attitude = (QF10_2 + QF10_3 + QF10_8) / 3  (Nguồn: OECD 2016, Annex 2).",
              ],
            ],
          },
          {
            kind: "table",
            rows: [
              [
                "Thành phần (Thang điểm)",
                "Cách tính & Chỉ báo chính",
                "Ngưỡng mục tiêu tối thiểu",
                "Kết quả trung bình (30 nước vs. OECD)",
              ],
              [
                "Kiến thức tài chính\n(Financial Knowledge)\n0 – 7 điểm",
                "7 câu (QK3–QK7c): giá trị thời gian của tiền (QK3), lãi vay (QK4), lãi đơn (QK5), lãi kép (QK6 – chỉ tính 1 điểm nếu QK5 đúng), rủi ro & lợi nhuận (QK7_1), định nghĩa lạm phát (QK7_2), đa dạng hóa (QK7_3). QK2 (phép chia) là câu tùy chọn không tính vào điểm 2015.",
                "≥ 5 / 7 điểm\n(tương đương ≥ 70%)",
                "Trung bình đạt ngưỡng: 56% (tất cả) và 63% (OECD; Bảng 12 ghi 62%). Cao nhất: Hồng Kông (TQ) 84%. Chênh lệch giới: 61% nam vs. 51% nữ (OECD: 69% nam vs. 56% nữ).",
              ],
              [
                "Hành vi tài chính\n(Financial Behaviour)\n0 – 9 điểm",
                "Đếm số hành vi tích cực: có trách nhiệm & lập ngân sách hộ gia đình (QF1–QF2), tiết kiệm chủ động (QF3 — không tính để tiền thụ động trong tài khoản), cân nhắc trước khi mua (QF10_1), trả hóa đơn đúng hạn (QF10_4), theo dõi tài chính (QF10_6), đặt mục tiêu dài hạn (QF10_7), chọn sản phẩm có so sánh/tư vấn độc lập (Qprod_D1), không vay mượn trang trải thiếu hụt (QF12).",
                "≥ 6 / 9 điểm",
                "Trung bình đạt ngưỡng: 51% (tất cả) và 54% (OECD). Cao nhất: Pháp 85%; thấp nhất: Hungary 25%. Có ngân sách: 60% (57% OECD). Mục tiêu dài hạn: 51% (50% OECD). Tư vấn độc lập: 19% (12% trên toàn mẫu khảo sát; 20% OECD).",
              ],
              [
                "Thái độ tài chính\n(Financial Attitudes)\n1 – 5 điểm",
                "Trung bình 3 phát biểu thái độ (QF10_2: sống cho hôm nay; QF10_3: thích tiêu hơn tiết kiệm dài hạn; QF10_8: tiền là để tiêu). Điểm cao phản ánh thái độ ưu tiên dài hạn.",
                "Đạt mức 4 hoặc 5 trên thang 5 điểm (ưu tiên dài hạn)",
                "Trung bình đạt ngưỡng: 50% (tất cả) và 55% (OECD). Dưới 30%: Jordan, Hồng Kông (TQ), Ba Lan. Trên 60%: Albania, Hungary, Bồ Đào Nha, Canada, Na Uy, New Zealand.",
              ],
              [
                "Tổng điểm tổng hợp\n(Overall Score)\n1 – 21 điểm",
                "Tổng cộng 3 thành phần Kiến thức + Hành vi + Thái độ.",
                "Không đặt ngưỡng chung; dùng so sánh quốc gia",
                "Trung bình: 13,2 / 21 (tất cả) và 13,7 / 21 (OECD). Cao nhất: Pháp (14,9), Phần Lan (14,8), Na Uy (14,6), Canada (14,6). Hồng Kông (14,4) là nền kinh tế ngoài OECD duy nhất vượt trung bình OECD.",
              ],
            ],
          },
          {
            kind: "text",
            text: "Các khoảng trống năng lực và kết luận chính sách nổi bật (Nguồn: OECD 2016): Chỉ 42% người trưởng thành hiểu lợi ích của lãi kép (compound interest) (48% ở OECD) và 58% tính được lãi đơn (65% ở OECD). Khoảng 2/3 nhận biết được đa dạng hóa (diversification) giúp giảm rủi ro đầu tư. Tự đánh giá kiến thức (QK1) nhìn chung sát thực tế, nhưng xuất hiện sự tự tin thái quá (over-confidence) ở Brazil, Ba Lan, Nam Phi và Thái Lan. Ngoài ra, OECD đề xuất 7 chỉ số nhị phân về Tài chính toàn diện (Financial Inclusion) (sở hữu sản phẩm thanh toán, tiết kiệm/hưu trí, bảo hiểm, tín dụng; biết ít nhất 5 sản phẩm; lựa chọn sản phẩm gần đây; và mức độ phụ thuộc gia đình/bạn bè).",
          },
          {
            kind: "sub",
            text: "2.3. Đầu tư tài chính là gì và vì sao sinh viên nên cân nhắc? (ACB)",
          },
          {
            kind: "text",
            text: "Định nghĩa gốc (Nguồn: ACB): Đầu tư tài chính là quá trình đưa một phần của tài sản vào các công cụ tài chính nhằm tăng giá trị vốn và tạo ra thu nhập bền vững trong tương lai. Đầu tư tài chính không chỉ đơn thuần là tích lũy tài sản mà còn giúp giới trẻ thực hiện mục tiêu tài chính, tạo nguồn thu nhập thụ động, bảo vệ tài sản và đa dạng hóa nguồn thu nhập.",
          },
          {
            kind: "text",
            text: "Theo ACB, việc có nên đầu tư tài chính hay không là quyết định cá nhân phụ thuộc vào tình hình tài chính và mục tiêu của mỗi người, nhưng giới trẻ nên cân nhắc dựa trên 4 lý do chính:",
          },
          {
            kind: "bullet",
            text: "Tăng thu nhập và tài sản: Tạo ra thu nhập bổ sung và gia tăng giá trị tài sản trong tương lai; sinh lời nhuận thụ động khi đầu tư đúng kênh.",
          },
          {
            kind: "bullet",
            text: "Bảo vệ tài sản: Đa dạng hóa nguồn thu nhập, giảm thiểu rủi ro tài chính thay vì chỉ phụ thuộc vào thu nhập từ công việc chính.",
          },
          {
            kind: "bullet",
            text: "Hình thành thói quen tài chính: Khuyến khích tiết kiệm, quản lý và kiểm soát tài chính cá nhân có tổ chức, góp phần ổn định tài chính tương lai.",
          },
          {
            kind: "bullet",
            text: "Khám phá tiềm năng và học hỏi: Hiểu về thị trường tài chính, các nguyên tắc đầu tư và cách vận hành của nền kinh tế; đồng thời lưu ý đầu tư luôn tồn tại rủi ro nên cần nghiên cứu kỹ và quản lý rủi ro thông minh.",
          },
          {
            kind: "sub",
            text: "2.4. Phân tích 5 kênh đầu tư tài chính hiệu quả cho sinh viên và giới trẻ (ACB)",
          },
          {
            kind: "text",
            text: "Bảng dưới đây tổng hợp đặc điểm và vai trò của 5 kênh đầu tư tài chính được ACB giới thiệu cho sinh viên và giới trẻ (Nguồn: ACB):",
          },
          {
            kind: "table",
            rows: [
              [
                "STT & Kênh đầu tư",
                "Bản chất / Hình thức thực hiện",
                "Lợi ích & Đặc điểm nổi bật theo nguồn",
              ],
              [
                "1. Chứng khoán và quỹ đầu tư",
                "Đầu tư vào cổ phiếu có tiềm năng tăng trưởng hoặc tham gia các quỹ đầu tư.",
                "Kênh phổ biến và hấp dẫn cho giới trẻ; tham gia quỹ đầu tư giúp phân tán rủi ro và tận dụng sự chuyên nghiệp của nhà quản lý quỹ.",
              ],
              [
                "2. Địa ốc và bất động sản",
                "Mua nhà, căn hộ để đầu tư hoặc cho thuê; đầu tư vào các dự án bất động sản tiềm năng.",
                "Kênh phổ biến, mang lại lợi nhuận bền vững và giúp tăng giá trị vốn trong dài hạn.",
              ],
              [
                "3. Tiền điện tử và blockchain",
                "Đầu tư vào các loại tiền điện tử như Bitcoin, Ethereum và khám phá công nghệ blockchain.",
                "Xu hướng mới trong đầu tư tài chính; có thể mang lại lợi nhuận cao và cơ hội tăng trưởng lớn (lưu ý rủi ro biến động thị trường).",
              ],
              [
                "4. Kinh doanh trực tuyến và khởi nghiệp",
                "Bán hàng qua mạng, cung cấp dịch vụ trực tuyến hoặc tham gia dự án khởi nghiệp.",
                "Kênh linh hoạt và sáng tạo; đòi hỏi nắm bắt xu hướng và phát triển mô hình kinh doanh phù hợp với thị trường hiện tại.",
              ],
              [
                "5. Gửi tiết kiệm ngân hàng",
                "Gửi tiết kiệm vào ngân hàng (ví dụ: các gói tiết kiệm tại ACB) và tận dụng dịch vụ tài khoản ngân hàng.",
                "Kênh đầu tư an toàn và ổn định giúp tích lũy vốn, hưởng lãi suất tiết kiệm, thẻ tín dụng và các sản phẩm tài chính khác.",
              ],
            ],
          },
          {
            kind: "text",
            text: "Các lưu ý quan trọng khi đầu tư tài chính (Nguồn: ACB): Tài liệu ghi nhận 3 lưu ý cốt lõi ở phần cuối gồm: (4) Đánh giá và quản lý rủi ro (xem xét biến động thị trường, khả năng chịu đựng rủi ro, phân tán đầu tư, đặt mức giới hạn lỗ và điều chỉnh danh mục); (5) Theo dõi và đánh giá đầu tư thường xuyên (không đặt một lần rồi quên; kịp thời điều chỉnh chiến lược và tái cân bằng danh mục); và (6) Kiên nhẫn và kiểm soát cảm xúc (không để cảm xúc chi phối khi thị trường biến động). Lưu ý: Nội dung chi tiết của 3 lưu ý đầu tiên (mục 1, 2, 3) không xuất hiện trong các đoạn trích được truy xuất từ tệp PDF nên được ghi nhận là [Nguồn không đề cập].",
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa / Ứng dụng",
        blocks: [
          {
            kind: "bullet",
            text: "Ứng dụng thực tế đo lường kiến thức tài chính (Nguồn: OECD 2016, Bảng 31): Trong bộ câu hỏi OECD/INFE, câu QK5 yêu cầu tính tổng số dư tài khoản sau khi cộng 2% lãi đơn trên số tiền gốc 100 (đáp án đúng là 102). Tiếp theo, câu QK6 kiểm tra hiểu biết về lãi kép trong 5 năm. Quy tắc chấm điểm chỉ tính 1 điểm cho QK6 nếu người trả lời đúng cả QK5 lẫn QK6 nhằm loại trừ yếu tố đoán mò. Kết quả khảo sát cho thấy trung bình tất cả các nước chỉ có 30% trả lời đúng đồng thời cả QK5 và QK6 (tỷ lệ này ở khối OECD là 37%).",
          },
          {
            kind: "bullet",
            text: "Minh họa chênh lệch hành vi và thái độ giữa các quốc gia (Nguồn: OECD 2016): Pháp dẫn đầu về hành vi tài chính với 85% người trưởng thành đạt ngưỡng tối thiểu (≥ 6/9), giúp Pháp đạt tổng điểm cao nhất (14,9/21). Ngược lại, Hungary chỉ có 25% dân số có ngân sách hộ gia đình và 27% tiết kiệm chủ động. Về tư vấn độc lập khi chọn sản phẩm tài chính, Hà Lan là quốc gia duy nhất có tỷ lệ người dùng thông tin/tư vấn độc lập cao hơn nhóm chỉ tự tìm hiểu chung.",
          },
          {
            kind: "bullet",
            text: "Ứng dụng sản phẩm gửi tiết kiệm cho sinh viên (Nguồn: ACB): ACB đưa ra ví dụ ứng dụng kênh gửi tiết kiệm ngân hàng thông qua các gói tiết kiệm và tài khoản ngân hàng đa dạng của ACB phù hợp với điều kiện tài chính của giới trẻ để tích lũy vốn an toàn. Đối với các kênh còn lại (chứng khoán, bất động sản, tiền điện tử, kinh doanh trực tuyến), nguồn ACB chỉ mô tả định tính mà không cung cấp số liệu vốn tối thiểu hay bài tập tính toán cụ thể [Nguồn không đề cập].",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: "3 trụ cột chính sách G20 & OECD: Giáo dục tài chính (2012), Bảo vệ người tiêu dùng tài chính (2011) và Tài chính toàn diện (2010) (OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Thang điểm OECD 21 điểm: Kiến thức (7) + Hành vi (9) + Thái độ (5). Ngưỡng đạt tối thiểu lần lượt là ≥ 5/7 kiến thức, ≥ 6/9 hành vi và mức 4–5/5 thái độ dài hạn (OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Điểm nghẽn lớn toàn cầu: Chỉ 42% hiểu lãi kép, 51% đạt ngưỡng hành vi, 60% có ngân sách hộ gia đình và 19% dùng tư vấn độc lập khi chọn sản phẩm (OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Bản chất đầu tư tài chính: Đưa một phần tài sản vào công cụ tài chính để tăng giá trị vốn, tạo thu nhập thụ động, bảo vệ tài sản và hình thành thói quen tài chính tốt (ACB).",
          },
          {
            kind: "bullet",
            text: "5 kênh đầu tư cho sinh viên: (1) Chứng khoán & quỹ đầu tư; (2) Địa ốc & bất động sản; (3) Tiền điện tử & blockchain; (4) Kinh doanh trực tuyến & khởi nghiệp; (5) Gửi tiết kiệm ngân hàng (ACB).",
          },
          {
            kind: "bullet",
            text: "Kỷ luật quản trị đầu tư: Phân tán đầu tư, đặt mức giới hạn lỗ, theo dõi và tái cân bằng danh mục thường xuyên, giữ kiên nhẫn và kiểm soát cảm xúc (ACB).",
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "written",
            prompt:
              "Theo báo cáo OECD (2016), tổng điểm năng lực tài chính (Overall Financial Literacy Score) tối đa là bao nhiêu điểm và thành phần nào chiếm tỷ trọng điểm lớn nhất?",
            explanation:
              "Tổng điểm tối đa là 21 điểm (Kiến thức 7 điểm + Hành vi 9 điểm + Thái độ 5 điểm). Thành phần Hành vi tài chính (Financial Behaviour) chiếm tỷ trọng lớn nhất (9/21 điểm) vì phúc lợi tài chính chủ yếu xuất phát từ các hành vi tích cực (Nguồn: OECD 2016, Phần IV).",
          },
          {
            kind: "written",
            prompt:
              "Trong khảo sát OECD (2016), tỷ lệ người trưởng thành trung bình trên toàn bộ 30 quốc gia/nền kinh tế hiểu được lợi ích của lãi kép (compound interest) và đạt ngưỡng mục tiêu tối thiểu về kiến thức tài chính (≥ 5/7 điểm) lần lượt là bao nhiêu?",
            explanation:
              "Trên toàn bộ các quốc gia tham gia khảo sát, chỉ 42% hiểu lợi ích cộng thêm của lãi kép trên tiền tiết kiệm (48% ở khối OECD) và trung bình 56% đạt ngưỡng tối thiểu ≥ 5/7 điểm về kiến thức tài chính (63% ở khối OECD; Bảng 12 ghi 62%) (Nguồn: OECD 2016, Key findings & Bảng 12).",
          },
          {
            kind: "written",
            prompt:
              "Trong bộ 5 kênh đầu tư tài chính hiệu quả cho sinh viên của ACB, kênh nào được mô tả là 'cách đầu tư tài chính an toàn và ổn định' giúp tích lũy vốn và tận dụng lãi suất, thẻ tín dụng?",
            explanation:
              "Gửi tiết kiệm ngân hàng (mục 5 trong danh sách 5 kênh đầu tư cho sinh viên) được mô tả là cách đầu tư an toàn và ổn định (Nguồn: ACB).",
          },
          {
            kind: "written",
            prompt:
              "Theo tài liệu ACB, việc quản lý rủi ro khi đầu tư tài chính cần thực hiện thông qua những biện pháp cụ thể nào?",
            explanation:
              "Theo mục '4. Đánh giá và quản lý rủi ro', nhà đầu tư cần xem xét biến động thị trường, khả năng chịu đựng rủi ro và mục tiêu đầu tư; quản lý rủi ro thông qua phân tán đầu tư, đặt mức giới hạn lỗ và điều chỉnh danh mục đầu tư theo tình hình thị trường (Nguồn: ACB).",
          },
          {
            kind: "written",
            prompt:
              "Từ kết quả khảo sát của OECD (2016) về 'sự tự tin thái quá' (over-confidence) và tỷ lệ sử dụng tư vấn độc lập thấp, hãy liên hệ với các lưu ý quản trị đầu tư của ACB để rút ra bài học cho sinh viên khi mới tham gia thị trường tài chính.",
            explanation:
              "OECD (2016) chỉ ra rằng ở một số nước (Brazil, Ba Lan, Nam Phi, Thái Lan), nhóm tự tin thái quá có điểm kiến thức thực tế không cao hơn nhóm trung bình và dễ sập bẫy gian lận; đồng thời chỉ 19% người chọn sản phẩm dùng thông tin độc lập. Do đó, khi mới đầu tư (nhất là vào các kênh biến động cao như chứng khoán hay tiền điện tử), sinh viên cần đánh giá kỹ rủi ro, phân tán đầu tư (đa dạng hóa), theo dõi danh mục thường xuyên và kiểm soát cảm xúc thay vì quyết định theo cảm tính (Nguồn: OECD 2016 & ACB).",
          },
        ],
      },
    ],
  },
  {
    id: "bai-hoc-nang-luc-va-quan-ly-tai-chinh-ca-nhan",
    title: "Đo lường và quản lý tài chính cá nhân",
    sourceTitle:
      "Năng lực Tài chính Cá nhân: Đo lường Quốc tế (OECD 2016) và Phương pháp Quản lý Hiệu quả (ACB)",
    source:
      "Tài liệu nguồn được sử dụng: OECD (2016) - Khảo sát năng lực tài chính của người lớn; ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất; MSB - Xu hướng quản lý tài chính cá nhân (ghi chú giới hạn dữ liệu trích xuất ở phần liên quan).",
    topic: "Kiến thức nền",
    summary:
      "Đối chiếu kiến thức, hành vi và thái độ tài chính với cách bạn quản lý tiền hằng ngày.",
    minutes: 16,
    audio: "/audio/lessons/bai-hoc-nang-luc-va-quan-ly-tai-chinh-ca-nhan.m4a",
    audioSeconds: 1066,
    tasteTags: ["balanced"],
    categoryTags: ["Học tập"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Sau khi hoàn thành bài học này, người học sẽ nắm được:",
          },
          {
            kind: "bullet",
            text: "Cấu trúc và phương pháp đo lường năng lực tài chính (financial literacy) của OECD/INFE thông qua ba trụ cột: kiến thức tài chính, hành vi tài chính và thái độ tài chính, cùng các chỉ báo tài chính toàn diện (financial inclusion) (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Công thức tính điểm tổng hợp năng lực tài chính (thang 1–21 và quy đổi thang 100) cũng như ngưỡng điểm mục tiêu tối thiểu (minimum target score) cho từng trụ cột (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Thực trạng năng lực tài chính của người trưởng thành tại 30 quốc gia và nền kinh tế, bao gồm chênh lệch giới tính, điểm yếu về lãi kép, đa dạng hóa rủi ro, lập ngân sách và tiết kiệm chủ động (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Các lợi ích cốt lõi và những phương pháp thực hành quản lý tài chính cá nhân hiệu quả (xác định thu nhập, dự tính chi tiêu, phân bổ mục tiêu, sử dụng thẻ tín dụng thông minh) (Nguồn: ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất).",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Tổng quan Khảo sát Năng lực Tài chính Người lớn OECD/INFE (2016)",
          },
          {
            kind: "text",
            text: "Khảo sát quốc tế năm 2016 sử dụng bộ công cụ chuẩn hóa OECD/INFE toolkit (bảng hỏi cập nhật năm 2015) để thu thập dữ liệu so sánh trên 30 quốc gia và nền kinh tế (trong đó có 17 quốc gia thành viên OECD) thuộc châu Phi, châu Á, châu Âu, châu Úc (Australasia), Bắc Mỹ và Nam Mỹ (Nguồn: OECD, 2016).",
          },
          {
            kind: "text",
            text: "Điểm nổi bật của khảo sát là đo lường năng lực tài chính vượt ra ngoài phạm vi kiến thức thuần túy, bao quát đồng thời kiến thức tài chính, hành vi tài chính, thái độ tài chính và mức độ tài chính toàn diện (việc nhận biết và nắm giữ các sản phẩm tài chính) (Nguồn: OECD, 2016).",
          },
          {
            kind: "sub",
            text: "2.2. Ba trụ cột và Công thức tính Điểm Năng lực Tài chính Tổng hợp",
          },
          {
            kind: "text",
            text: "Bộ công cụ OECD/INFE lượng hóa năng lực tài chính của mỗi cá nhân trưởng thành thông qua ba điểm thành phần chính (Nguồn: OECD, 2016):",
          },
          {
            kind: "bullet",
            text: "Kiến thức tài chính (Financial knowledge, thang 0–7): Đo lường qua 7 câu hỏi cốt lõi (QK3 đến QK7_3) về giá trị thời gian của tiền và lạm phát, lãi suất khoản vay, tính lãi đơn cộng gốc, lãi kép (compound interest) (chỉ tính điểm QK6 khi trả lời đúng cả câu tính lãi đơn QK5 nhằm loại trừ yếu tố đoán ngẫu nhiên), rủi ro và lợi nhuận (risk and return), định nghĩa lạm phát, và đa dạng hóa rủi ro (diversification). Câu hỏi chia đơn giản (QK2) trở thành câu tùy chọn và không tính vào điểm năm 2015. Ngưỡng điểm mục tiêu tối thiểu là từ 5/7 trở lên (trả lời đúng ít nhất 70% số câu hỏi) (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Hành vi tài chính (Financial behaviour, thang 0–9): Đếm số lượng hành vi tài chính thông minh mà người trả lời thực hiện, gồm: chịu trách nhiệm quản lý tiền và có ngân sách hộ gia đình; tiết kiệm chủ động (active saving) trong 12 tháng gần nhất (lưu ý: để tiền tự tích tụ trong tài khoản vãng lai current account được chấm 0 điểm vì không thể hiện hành động tiết kiệm chủ động); cân nhắc khả năng chi trả trước khi mua; thanh toán hóa đơn đúng hạn; theo dõi sát tình hình tài chính cá nhân; đặt mục tiêu tài chính dài hạn và nỗ lực đạt được; lựa chọn sản phẩm tài chính có so sánh/thông tin độc lập; và tránh vay mượn để trang trải cuộc sống. Ngưỡng điểm mục tiêu tối thiểu là từ 6/9 trở lên (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Thái độ tài chính (Financial attitudes, thang 1–5): Đánh giá mức độ ưu tiên dài hạn qua 3 phát biểu (QF10_2: sống cho hiện tại; QF10_3: thích chi tiêu hơn tiết kiệm dài hạn; QF10_8: tiền sinh ra là để tiêu). Điểm thái độ bằng trung bình cộng điểm của 3 phát biểu (chia cho 3). Mức 4 hoặc 5 trên thang 5 điểm (không đồng ý hoặc rất không đồng ý với các phát biểu ngắn hạn) được xem là ngưỡng mục tiêu tối thiểu (Nguồn: OECD, 2016).",
          },
          {
            kind: "text",
            text: "Công thức tính Điểm năng lực tài chính tổng hợp (Overall financial literacy score) và quy đổi về thang 100:",
          },
          {
            kind: "table",
            rows: [
              [
                "Overall Score = S_knowledge (0–7) + S_behaviour (0–9) + S_attitudes (1–5)   [Thang 1 – 21]\nNormalised Score = Overall Score × (100 / 21)   [Quy đổi thang 100]\nNguồn: OECD (2016) - Khảo sát năng lực tài chính của người lớn",
              ],
            ],
          },
          {
            kind: "text",
            text: "Bảng dưới đây đối chiếu các trụ cột đo lường và điểm trung bình thực tế từ khảo sát trên 30 quốc gia/nền kinh tế:",
          },
          {
            kind: "table",
            rows: [
              [
                "Trụ cột / Chỉ số",
                "Thang điểm",
                "Ngưỡng mục tiêu tối thiểu",
                "Điểm TB (Tất cả / OECD)",
                "Tỷ lệ đạt ngưỡng TB (Tất cả / OECD)",
              ],
              [
                "Kiến thức tài chính",
                "0 – 7",
                "≥ 5 / 7 (≥ 70%)",
                "4,6 / 4,9",
                "56% / 62%–63%",
              ],
              [
                "Hành vi tài chính",
                "0 – 9",
                "≥ 6 / 9",
                "5,4 / 5,4",
                "51% / 54%",
              ],
              [
                "Thái độ tài chính",
                "1 – 5",
                "Mức 4–5 (ưu tiên dài hạn)",
                "3,3 / 3,4",
                "[Nguồn không nêu tỷ lệ TB chung]",
              ],
              [
                "Điểm tổng hợp",
                "1 – 21",
                "Không áp dụng ngưỡng chung",
                "13,2 / 13,7",
                "Dẫn đầu: Pháp (14,9), Phần Lan (14,8)",
              ],
            ],
          },
          {
            kind: "text",
            text: "Nhận xét trọng tâm: Điểm trung bình tổng hợp trên toàn 30 quốc gia và nền kinh tế đạt 13,2/21 (khối OECD đạt 13,7/21). Có sự chênh lệch rõ giữa các quốc gia: Pháp (14,9), Phần Lan (14,8), Na Uy (14,6) và Canada (14,6) dẫn đầu, trong khi Ba Lan (11,6) và Belarus (11,7) nằm ở nhóm cuối (Nguồn: OECD, 2016).",
          },
          {
            kind: "sub",
            text: "2.3. Thực trạng Năng lực Tài chính và Tài chính Toàn diện (OECD, 2016)",
          },
          {
            kind: "bullet",
            text: "Khoảng trống kiến thức cốt lõi: Trên toàn mẫu, 44% người trưởng thành chưa đạt ngưỡng tối thiểu về kiến thức tài chính (Hong Kong, Trung Quốc đạt cao nhất với 84%, trong khi Nam Phi chỉ đạt 31%). Chỉ 42% (OECD: 48%) hiểu lợi ích bổ sung của lãi kép; chỉ 58% (OECD: 65%) tính được phần trăm lãi đơn trên tiền tiết kiệm; và chỉ khoảng 2/3 biết rằng có thể giảm rủi ro đầu tư bằng cách mua nhiều loại cổ phiếu khác nhau (tại Nga, Thái Lan, Malaysia và BVI, không quá một nửa hiểu khái niệm đa dạng hóa rủi ro) (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Chênh lệch giới tính và tự tin thái quá (Over-confidence): Có 61% nam giới đạt ngưỡng kiến thức tối thiểu so với 51% nữ giới (OECD: 69% nam so với 56% nữ); khác biệt có ý nghĩa thống kê ở 19/30 quốc gia/nền kinh tế. Tuy nhiên, về hành vi tài chính, phân tích hồi quy cho thấy không có khác biệt có ý nghĩa thống kê giữa nam và nữ sau khi kiểm soát quốc gia, độ tuổi và học vấn. Đáng chú ý, tại Brazil, Ba Lan, Nam Phi và Thái Lan, những người tự đánh giá kiến thức ở mức cao/rất cao lại có điểm thực tế không cao hơn nhóm tự đánh giá trung bình, phản ánh sự tự tin thái quá dễ dẫn đến rủi ro chọn sai giao dịch hoặc bị lừa đảo (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Hành vi lập ngân sách, tiết kiệm và khả năng chống chịu (Financial resilience): Trung bình chỉ 60% hộ gia đình có ngân sách (OECD: 57%), 59% người trưởng thành là người tiết kiệm chủ động (OECD: 60%), và 51% đặt mục tiêu tài chính dài hạn (OECD: 50%). Trong 2 năm gần nhất, chỉ 44% người mua sản phẩm tài chính có tìm hiểu so sánh giữa các nhà cung cấp (OECD: 46%) và chỉ 19% (OECD: 20%) sử dụng thông tin độc lập. Trung bình 34% (OECD: 27%) từng không đủ trang trải cuộc sống trong 12 tháng trước khảo sát, và 20% phải đi vay để bù đắp (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Tài chính toàn diện (Financial inclusion): Được đo qua 7 chỉ báo (nắm giữ sản phẩm thanh toán, tiết kiệm/hưu trí, bảo hiểm, tín dụng; nhận biết ít nhất 5 sản phẩm; mới lựa chọn sản phẩm; và dựa vào gia đình/bạn bè để tiết kiệm hoặc trang trải). Trung bình 89% nhận biết ít nhất 5 sản phẩm tài chính (OECD: 91%), 61% mới lựa chọn sản phẩm (OECD: 59%), và 16% dựa vào gia đình, bạn bè (OECD: 11%) (Nguồn: OECD, 2016).",
          },
          {
            kind: "sub",
            text: "2.4. Lợi ích và Phương pháp Quản lý Tài chính Cá nhân Hiệu quả (ACB)",
          },
          {
            kind: "text",
            text: "Quản lý tài chính cá nhân hiệu quả mang lại ba lợi ích thiết thực: (1) Quản lý và hạn chế các khoản nợ; (2) Gia tăng tài sản thông qua đầu tư hiệu quả vào các lĩnh vực có tiềm năng phát triển để tăng thu nhập; và (3) Nâng cao mức sống, giúp có thời gian và tiền bạc cho sở thích cá nhân, tăng cường sức khỏe tinh thần và tạo niềm vui trong cuộc sống (Nguồn: ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất).",
          },
          {
            kind: "text",
            text: "Các phương pháp thực hành quản lý tài chính cá nhân hiệu quả được trích xuất từ nguồn ACB gồm:",
          },
          {
            kind: "bullet",
            text: "1. Xác định nguồn thu nhập: Tính tổng thu nhập hàng tháng bằng cách cộng toàn bộ tiền lương, tiền thưởng, hoa hồng và các nguồn thu nhập khác để biết chính xác số tiền có thể dùng cho chi tiêu hàng ngày, tiết kiệm và đầu tư (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "2. Dự tính các khoản chi tiêu trong tháng/tương lai: Lập kế hoạch cho các khoản chi gồm tiền nhà, tiền điện, tiền nước, tiền điện thoại, chi phí ăn uống và các khoản chi khác; phân bổ số tiền cụ thể cho từng khoản để tránh chi tiêu quá đà và không bị thiếu tiền (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "3. Phân bổ nguồn tài chính thích hợp cho các mục tiêu: Sau khi dự tính chi tiêu, phân bổ nguồn tiền hợp lý cho các mục tiêu như tiết kiệm, đầu tư, trả nợ và các mục tiêu khác (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "4. Sử dụng thẻ tín dụng một cách thông minh: Thực hiện đồng bộ 4 gợi ý: đặt giới hạn chi tiêu cho thẻ tín dụng; dùng thẻ tín dụng thanh toán hóa đơn; dùng thẻ để tích lũy điểm thưởng; và thanh toán dư nợ thẻ tín dụng đúng hạn (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Ghi chú về phần nội dung còn lại: Chi tiết các cách thứ 5, 6, 7 trong tài liệu ACB (ngoài phần tóm tắt chung có đề cập đến đầu tư chiến lược và chuẩn bị cho mục tiêu mua nhà/giáo dục) và nội dung chi tiết từ tài liệu MSB - Xu hướng quản lý tài chính cá nhân.pdf: [Nguồn không đề cập chi tiết trong các đoạn trích được truy xuất].",
          },
          {
            kind: "sub",
            text: "2.5. Khuyến nghị Chính sách nhằm Cải thiện Năng lực Tài chính (OECD, 2016)",
          },
          {
            kind: "bullet",
            text: "Giáo dục tài chính sớm: Triển khai giáo dục tài chính từ sớm, lý tưởng nhất là ngay trong nhà trường (khẳng định lại Khuyến nghị năm 2005 của OECD) nhằm hình thành kiến thức, kỹ năng và thái độ tích cực từ nhỏ (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Củng cố kiến thức nền và năng lực tính toán ứng dụng (Applied numeracy): Tập trung vào lãi kép, đa dạng hóa rủi ro, tác động của lạm phát và kỹ năng tính phần trăm cơ bản (công cụ số không thể thay thế hoàn toàn nền tảng tính toán); đồng thời có chương trình mục tiêu thu hẹp khoảng cách giới tính (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Đơn giản hóa hành vi tài chính tốt và bảo vệ người tiêu dùng: Khuyến khích công cụ lập ngân sách thân thiện với dữ liệu thời gian thực, thanh toán hóa đơn tự động, bảng so sánh sản phẩm miễn phí và tư vấn độc lập (kể cả robo advice được quản lý chặt chẽ), kết hợp khung pháp lý bảo vệ người tiêu dùng nhằm ngăn ngừa bẫy nợ tín dụng chi phí cao (Nguồn: OECD, 2016).",
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa / Ứng dụng",
        blocks: [
          {
            kind: "bullet",
            text: "Minh họa 1 – Khoảng cách giữa tính lãi đơn và hiểu lãi kép (OECD, 2016): Trong bài kiểm tra năng lực tài chính, câu QK5 yêu cầu tính số dư tài khoản sau khi cộng 2% lãi suất (đáp án đúng là 102) để đo năng lực tính toán ứng dụng, còn câu QK6 kiểm tra nhận thức về giá trị tiền lãi sau 5 năm tính lãi kép (lớn hơn 5 lần lãi đơn). Tại Hong Kong (Trung Quốc), có tới 79% tính đúng lãi đơn nhưng chỉ 58% trả lời đúng câu lãi kép; trên toàn 30 nước, chỉ 30% (3/10) trả lời đúng câu lãi kép (OECD: 37%). Điều này chứng minh khó khăn về lãi kép không chỉ bắt nguồn từ khả năng tính nhẩm mà do thiếu hiểu biết về bản chất sinh lời tích lũy.",
          },
          {
            kind: "bullet",
            text: "Minh họa 2 – Tương phản về lập ngân sách và tiết kiệm chủ động giữa các quốc gia (OECD, 2016): Tỷ lệ người dân vừa chịu trách nhiệm tài chính vừa có ngân sách hộ gia đình rất cao ở Latvia (81%), Malaysia (81%) và Pháp (76%), nhưng rất thấp ở Hungary (24%) và Áo (29%). Tương tự, tỷ lệ người tiết kiệm chủ động đạt 86% tại Thái Lan, 84% tại Na Uy và 83% tại Pháp, trong khi ở Hungary chỉ đạt 27%.",
          },
          {
            kind: "bullet",
            text: "Minh họa 3 – Ứng dụng 4 nguyên tắc dùng thẻ tín dụng trong chi tiêu cá nhân (ACB): Thay vì chi tiêu không kiểm soát, người dùng thiết lập hạn mức chi tiêu cho thẻ, dùng thẻ để thanh toán các hóa đơn định kỳ nhằm tích lũy điểm thưởng và thanh toán toàn bộ dư nợ đúng hạn để tránh phát sinh nợ xấu.",
          },
          {
            kind: "text",
            text: "Lưu ý: Các ví dụ minh họa hoặc case study định lượng về xu hướng quản lý tài chính từ nguồn MSB - Xu hướng quản lý tài chính cá nhân.pdf: [Nguồn không đề cập trong các đoạn trích được truy xuất].",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: "Khung đo lường OECD/INFE (30 quốc gia/nền kinh tế): Đánh giá toàn diện trên 3 trụ cột — Kiến thức (0–7), Hành vi (0–9), Thái độ (1–5) — cùng 7 chỉ báo Tài chính toàn diện (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Công thức và Ngưỡng mục tiêu tối thiểu: Điểm tổng hợp (1–21) = Kiến thức + Hành vi + Thái độ; ngưỡng tối thiểu là ≥ 5/7 (Kiến thức) và ≥ 6/9 (Hành vi) (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Lỗ hổng kiến thức phổ biến: 44% người trưởng thành không đạt ngưỡng kiến thức tối thiểu; chỉ 42% hiểu lãi kép và 61% nam đạt ngưỡng so với 51% nữ (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Điểm nghẽn hành vi: Chỉ 60% hộ gia đình có ngân sách, 59% tiết kiệm chủ động (không tính để tiền nhàn rỗi trong tài khoản vãng lai) và chỉ 19% tham khảo thông tin độc lập khi chọn sản phẩm (Nguồn: OECD, 2016).",
          },
          {
            kind: "bullet",
            text: "Quy trình nền tảng quản lý cá nhân: Xác định tổng thu nhập hàng tháng → Dự tính chi tiêu hiện tại/tương lai → Phân bổ nguồn tiền cho mục tiêu (tiết kiệm, đầu tư, trả nợ) → Kiểm soát thẻ tín dụng bằng hạn mức và trả nợ đúng hạn (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Nguyên tắc nâng cao năng lực: Kết hợp giáo dục tài chính sớm, công cụ lập ngân sách thời gian thực và khung pháp lý bảo vệ người tiêu dùng để tăng khả năng chống chịu cú sốc tài chính (Nguồn: OECD, 2016).",
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "choice",
            prompt:
              "Theo khung đo lường của OECD/INFE (2016), Điểm năng lực tài chính tổng hợp (Overall financial literacy score) trước khi quy đổi về thang 100 được tính từ các thành phần nào và có biên độ bao nhiêu?",
            options: {
              A: "Kiến thức (0–7) + Hành vi (0–9), biên độ 0–16",
              B: "Kiến thức (0–7) + Hành vi (0–9) + Thái độ (1–5), biên độ 1–21",
              C: "Kiến thức (0–8) + Hành vi (0–10) + Thái độ (1–5), biên độ 1–23",
              D: "Kiến thức (0–10) + Tài chính toàn diện (0–7), biên độ 0–17",
            },
            correct: "B",
            explanation:
              "Điểm tổng hợp bằng tổng của Kiến thức (tối đa 7) + Hành vi (tối đa 9) + Thái độ (thang 1–5), nhận giá trị từ 1 đến 21 và có thể quy đổi sang thang 100 bằng cách nhân với 100/21 (Nguồn: OECD, 2016 - Mục Computing overall financial literacy score).",
          },
          {
            kind: "choice",
            prompt:
              'Trong khảo sát OECD (2016), vì sao việc để tiền tự tích tụ trong tài khoản vãng lai (current account) KHÔNG được tính điểm cho hành vi "tiết kiệm chủ động" (active saving)?',
            options: {
              A: "Vì tài khoản vãng lai luôn bị tính phí quản lý cao",
              B: "Vì không có hành vi hay quy trình tiết kiệm chủ động nào diễn ra",
              C: "Vì câu hỏi QF3 chỉ khảo sát người đầu tư cổ phiếu",
              D: "Vì tài khoản vãng lai không được xem là sản phẩm tài chính",
            },
            correct: "B",
            explanation:
              "Chỉ báo tiết kiệm chủ động (QF3) chỉ ghi nhận các hành động tiết kiệm có chủ đích; việc để tiền tích tụ trong tài khoản vãng lai bị chấm 0 điểm vì không có hành vi hoặc quy trình tiết kiệm nào đi kèm (Nguồn: OECD, 2016 - Box 5 & Table 32).",
          },
          {
            kind: "choice",
            prompt:
              "Theo kết quả khảo sát tại 30 quốc gia và nền kinh tế của OECD (2016), tỷ lệ người trưởng thành nhận thức được lợi ích bổ sung của lãi kép (interest compounding) trên tiền tiết kiệm là bao nhiêu?",
            options: {
              A: "42% (trung bình OECD: 48%)",
              B: "56% (trung bình OECD: 63%)",
              C: "58% (trung bình OECD: 65%)",
              D: "84% (trung bình OECD: 79%)",
            },
            correct: "A",
            explanation:
              "Chỉ 42% người trưởng thành trên toàn mẫu (và 48% ở các nước OECD) nhận biết lợi ích bổ sung của lãi kép trên tiền tiết kiệm (Nguồn: OECD, 2016 - Phần Key findings về Financial knowledge).",
          },
          {
            kind: "choice",
            prompt:
              "Theo tài liệu ACB, đâu KHÔNG phải là gợi ý để sử dụng thẻ tín dụng một cách thông minh trong quản lý tài chính cá nhân?",
            options: {
              A: "Đặt giới hạn chi tiêu cho thẻ tín dụng",
              B: "Sử dụng thẻ tín dụng để thanh toán hóa đơn và tích lũy điểm thưởng",
              C: "Thanh toán dư nợ thẻ tín dụng đúng hạn",
              D: "Dùng thẻ tín dụng để rút tiền mặt đầu tư ngắn hạn nhằm tối đa hóa hạn mức",
            },
            correct: "D",
            explanation:
              "Tài liệu ACB gợi ý 4 cách dùng thẻ tín dụng thông minh gồm: đặt giới hạn chi tiêu, thanh toán hóa đơn, tích lũy điểm thưởng và thanh toán dư nợ đúng hạn; không đề cập việc rút tiền mặt để đầu tư (Nguồn: ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất).",
          },
          {
            kind: "written",
            prompt:
              'Trình bày sự khác biệt giữa chênh lệch giới tính về "kiến thức tài chính" và "hành vi tài chính" trong báo cáo OECD (2016), đồng thời giải thích rủi ro của hiện tượng "tự tin thái quá" (over-confidence) được khảo sát chỉ ra.',
            explanation:
              'Về giới tính, 61% nam giới đạt ngưỡng tối thiểu kiến thức tài chính so với 51% nữ giới (OECD: 69% vs. 56%), và điểm kiến thức của nữ thấp hơn có ý nghĩa thống kê ngay cả khi kiểm soát quốc gia, tuổi và học vấn; ngược lại, về hành vi tài chính, hồi quy cho thấy nam và nữ không khác biệt có ý nghĩa thống kê sau khi kiểm soát các yếu tố này. Về "tự tin thái quá", tại Brazil, Ba Lan, Nam Phi và Thái Lan, nhóm tự đánh giá kiến thức cao/rất cao có điểm thực tế không cao hơn nhóm trung bình; điều này khiến họ dễ tự quyết định mà không tìm hỗ trợ và có nguy cơ chọn phải giao dịch lừa đảo (Nguồn: OECD, 2016 - Chương I & Chương II).',
          },
        ],
      },
    ],
  },
  {
    id: "bai-hoc-oecd-2016-2022-nang-luc-tai-chinh",
    title: "Năng lực tài chính theo chuẩn OECD 2016 và 2022",
    sourceTitle:
      "Đo lường Năng lực Tài chính Cá nhân và Tài chính Toàn diện theo Chuẩn OECD/INFE (2016 & 2022)",
    source:
      "Nguồn tài liệu gốc: OECD (2016) - Khảo sát năng lực tài chính của người lớn; OECD (2022) - Bộ công cụ đo lường tài chính và tài chính toàn diện.",
    topic: "OECD",
    summary:
      "Khám phá cách OECD đo lường năng lực tài chính và khả năng tiếp cận dịch vụ tài chính.",
    minutes: 15,
    audio: "/audio/lessons/bai-hoc-oecd-2016-2022-nang-luc-tai-chinh.m4a",
    audioSeconds: 1479,
    tasteTags: ["balanced"],
    categoryTags: ["Học tập"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Sau khi hoàn thành bài học này, người học sẽ nắm vững các nội dung trọng tâm về khung đo lường năng lực tài chính quốc tế của OECD/INFE:",
          },
          {
            kind: "bullet",
            text: "Hiểu rõ định nghĩa chuẩn về năng lực tài chính (financial literacy) theo Khuyến nghị của OECD năm 2020 và cấu trúc 3 trụ cột cốt lõi: Kiến thức, Hành vi và Thái độ tài chính (Nguồn: OECD 2016; OECD 2022).",
          },
          {
            kind: "bullet",
            text: "Nắm được công thức tính điểm tổng thể thang 21 điểm, cách quy đổi chuẩn hóa thang 100 và ngưỡng mục tiêu tối thiểu cho từng cấu phần (Nguồn: OECD 2016; OECD 2022).",
          },
          {
            kind: "bullet",
            text: "Phân tích được thực trạng năng lực tài chính toàn cầu qua kết quả khảo sát 30 quốc gia và nền kinh tế năm 2016, bao gồm khoảng cách về lãi kép, đa dạng hóa rủi ro, chênh lệch giới tính và hiện tượng tự tin thái quá (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Cập nhật được những mở rộng quan trọng của Bộ công cụ OECD/INFE phiên bản 2022: năng lực tài chính số, tài chính bền vững, khả năng chống chịu tài chính, an sinh tài chính và bảo vệ người tiêu dùng (Nguồn: OECD 2022).",
          },
          {
            kind: "bullet",
            text: "Vận dụng được bộ câu hỏi kiến thức tài chính chuẩn (QK2–QK7c) để đánh giá các khái niệm giá trị thời gian của tiền, lãi đơn, lãi kép, lạm phát và đa dạng hóa rủi ro (Nguồn: OECD 2016).",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Định nghĩa Năng lực Tài chính và Tiến trình Phát triển Bộ công cụ OECD/INFE",
          },
          {
            kind: "text",
            text: "Mạng lưới Giáo dục Tài chính Quốc tế của OECD (OECD/INFE) bắt đầu xây dựng bộ công cụ đo lường từ năm 2009 dựa trên tài liệu nghiên cứu của Kempson (2009). Phiên bản đầu tiên hoàn thành năm 2010, được thí điểm năm 2010 và được các nhà lãnh đạo G20 hoan nghênh vào tháng 9/2013 (Nguồn: OECD 2022).",
          },
          {
            kind: "table",
            rows: [
              [
                "Định nghĩa chuẩn về Năng lực Tài chính (2020 OECD Recommendation on Financial Literacy)\n“Sự kết hợp giữa nhận thức (awareness), kiến thức (knowledge), kỹ năng (skills), thái độ (attitudes) và hành vi (behaviours) tài chính cần thiết để đưa ra các quyết định tài chính đúng đắn và cuối cùng đạt được an sinh tài chính cá nhân (individual financial well-being).” (Nguồn: OECD 2022, Mục 1.3).",
              ],
            ],
          },
          {
            kind: "text",
            text: "Quá trình cập nhật bộ công cụ trải qua các cột mốc chính: sửa đổi năm 2015 (phục vụ khảo sát 2015/16 công bố báo cáo 30 quốc gia năm 2016 và báo cáo G20 năm 2017); sửa đổi năm 2018 (bổ sung khía cạnh an sinh tài chính chủ quan, dùng cho khảo sát 2019/20); và phiên bản 2022 (chuẩn bị cho khảo sát phối hợp 2022/23) (Nguồn: OECD 2022).",
          },
          {
            kind: "sub",
            text: "2.2. Khung đo lường 3 cấu phần và Công thức tính điểm (Thang 21 điểm)",
          },
          {
            kind: "text",
            text: "OECD/INFE đo lường năng lực tài chính tổng thể dựa trên tổng điểm của 3 cấu phần với tổng điểm tối đa là 21 điểm (dao động từ 1 đến 21 điểm) (Nguồn: OECD 2016). Trong đó, điểm hành vi chiếm tỷ trọng lớn nhất (9/21 điểm) nhằm phản ánh quan điểm rằng an sinh tài chính bắt nguồn chủ yếu từ các hành vi tích cực (Nguồn: OECD 2016).",
          },
          {
            kind: "table",
            rows: [
              [
                "Công thức tính Điểm Năng lực Tài chính Tổng thể (Overall Financial Literacy Score)\nS_total = S_knowledge + S_behaviour + S_attitudes\nTrong đó: S_knowledge ∈ [0, 7] (7 câu hỏi kiến thức); S_behaviour ∈ [0, 9] (9 hành vi tài chính); S_attitudes ∈ [1, 5] (trung bình cộng 3 phát biểu thái độ).\nChuẩn hóa về thang 100 để báo cáo:  S_100 = S_total × (100 / 21)\n(Nguồn: OECD 2016, Phụ lục phương pháp tính điểm; OECD 2022, Phụ lục A).",
              ],
            ],
          },
          {
            kind: "table",
            rows: [
              [
                "Cấu phần đo lường",
                "Thang điểm",
                "Mức mục tiêu tối thiểu",
                "Nội dung & Quy tắc chấm điểm chính (OECD 2016 & 2022)",
              ],
              [
                "Kiến thức tài chính\n(Financial Knowledge)",
                "0 – 7 điểm",
                "≥ 5 / 7 điểm",
                "Gồm 7 câu hỏi chuẩn (QK3 đến QK7c / QK7_3). Mỗi câu đúng được 1 điểm. Riêng câu lãi kép (QK6) chỉ được tính điểm nếu người trả lời làm đúng cả câu lãi đơn (QK5). Câu QK2 (phép chia) là tùy chọn từ 2015 và không tính vào điểm chính.",
              ],
              [
                "Hành vi tài chính\n(Financial Behaviour)",
                "0 – 9 điểm",
                "≥ 6 / 9 điểm",
                "Đếm số lượng hành vi tài chính tích cực: chịu trách nhiệm tiền bạc & có ngân sách hộ gia đình (QF1 & QF2); tiết kiệm chủ động trong 12 tháng (QF3 – không tính việc để tiền tự tích tụ trong tài khoản ngân hàng); cân nhắc kỹ trước khi mua (QF10_1); trả hóa đơn đúng hạn (QF10_4); theo dõi tài chính cá nhân (QF10_6); đặt mục tiêu dài hạn (QF10_7); và không dùng vay nợ rủi ro/quá hạn để trang trải thiếu hụt.",
              ],
              [
                "Thái độ tài chính\n(Financial Attitudes)",
                "1 – 5 điểm",
                "> 3 / 5 điểm",
                "Trung bình cộng điểm của 3 phát biểu ngắn hạn: sống cho hôm nay (QF10_2), thích tiêu tiền hơn tiết kiệm dài hạn (QF10_3), và tiền là để tiêu (QF10_8). Điểm cao thể hiện mức độ KHÔNG đồng ý với tư duy ngắn hạn.",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.3. Kết quả Khảo sát Năng lực Tài chính 30 Quốc gia (OECD 2016)",
          },
          {
            kind: "text",
            text: "Dữ liệu khảo sát năm 2016 trên 30 quốc gia và nền kinh tế cho thấy mặt bằng năng lực tài chính toàn cầu còn nhiều khoảng trống đáng kể (Nguồn: OECD 2016):",
          },
          {
            kind: "bullet",
            text: "Điểm tổng thể trung bình: 13,2 / 21 điểm trên tất cả các nước tham gia (Kiến thức: 4,6; Hành vi: 5,4; Thái độ: 3,3) và 13,7 / 21 điểm tại các nước OECD (Kiến thức: 4,9; Hành vi: 5,4; Thái độ: 3,4). Các nước dẫn đầu gồm Pháp (14,9), Phần Lan (14,8), Na Uy (14,6) và Canada (14,6); thấp nhất là Ba Lan (11,6) và Belarus (11,7) (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Kiến thức tài chính: Chỉ 56% người lớn trên tất cả các nước (và 63% tại các nước OECD) đạt mức mục tiêu tối thiểu ≥ 5/7 điểm. Hồng Kông (Trung Quốc) đạt cao nhất với 84%. Các điểm yếu lớn nhất là lãi kép (compound interest) — chỉ 42% hiểu lợi ích lãi kép (48% ở OECD) và chỉ 30% làm đúng đồng thời cả lãi đơn lẫn lãi kép (37% ở OECD) — cùng khái niệm đa dạng hóa rủi ro (diversification) (64% toàn bộ / 65% OECD) (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Hành vi tài chính: Chỉ 51% người lớn (54% tại OECD) đạt mức tối thiểu ≥ 6/9 điểm (Pháp cao nhất 85%, Hungary 25%). Tỷ lệ có ngân sách hộ gia đình đạt 60% (57% OECD), đặt mục tiêu dài hạn đạt 50% (51% OECD), so sánh sản phẩm khi mua mới đạt 44% (46% OECD) và chỉ 19% sử dụng nguồn thông tin độc lập (20% OECD) (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Chênh lệch giới tính và tự tin thái quá: Về kiến thức, 61% nam giới đạt mức tối thiểu so với 51% nữ giới (69% so với 56% ở OECD; khác biệt có ý nghĩa thống kê tại 19/30 nước). Ngược lại, về hành vi, không có khác biệt giới tính có ý nghĩa thống kê khi kiểm soát tuổi, học vấn và quốc gia; còn về thái độ (> 3 điểm), nữ giới đạt tỷ lệ cao hơn nam giới (53% so với 47%). Ngoài ra, tại Brazil, Ba Lan, Nam Phi và Thái Lan xuất hiện tình trạng tự tin thái quá (over-confidence), khi nhóm tự nhận hiểu biết cao lại không có điểm cao hơn nhóm trung bình (Nguồn: OECD 2016).",
          },
          {
            kind: "sub",
            text: "2.4. Tài chính Toàn diện và Các Mở rộng Mới trong Bộ công cụ OECD (2022)",
          },
          {
            kind: "text",
            text: "Phiên bản Bộ công cụ OECD/INFE năm 2022 hướng tới đối tượng người trưởng thành từ 18 đến 79 tuổi (hoặc giới hạn trên 69 tuổi ở các nước phù hợp), mở rộng phạm vi từ năng lực tài chính truyền thống sang các kết quả đầu ra và bối cảnh số hóa (Nguồn: OECD 2022).",
          },
          {
            kind: "table",
            rows: [
              [
                "Tiêu chí so sánh",
                "Bộ công cụ OECD (2016)",
                "Bộ công cụ OECD (2022)",
              ],
              [
                "Phạm vi khái niệm cốt lõi",
                "Tập trung vào Năng lực tài chính (Kiến thức, Hành vi, Thái độ) và 7 chỉ số Tài chính toàn diện cơ bản.",
                "Mở rộng toàn diện sang Năng lực tài chính số, Tài chính bền vững, Khả năng chống chịu tài chính và An sinh tài chính.",
              ],
              [
                "Năng lực tài chính số\n(Digital Financial Literacy)",
                "Chưa có mô-đun đo lường riêng.",
                "Bổ sung câu hỏi nắm giữ/sử dụng sản phẩm tài chính số và 3 cấu phần (kiến thức, thái độ, hành vi số) để tính điểm năng lực tài chính số.",
              ],
              [
                "An sinh tài chính\n(Financial Well-being)",
                "Chưa tích hợp bộ câu hỏi chuẩn hóa riêng.",
                "Tích hợp 5 câu hỏi an sinh tài chính ngắn của CFPB (Hoa Kỳ) và các câu hỏi an sinh tài chính của OECD.",
              ],
              [
                "Tài chính bền vững & Bảo vệ người tiêu dùng",
                "Nhấn mạnh khung pháp lý bảo vệ người tiêu dùng trong khuyến nghị chính sách.",
                "Đo lường trực tiếp việc nắm giữ sản phẩm tài chính bền vững, thái độ với tài chính bền vững, và trải nghiệm là nạn nhân lừa đảo tài chính (financial scam).",
              ],
              [
                "Công thức điểm kiến thức chuẩn",
                "7 câu hỏi (QK3 – QK7c), thang điểm 0 – 7.",
                "Giữ nguyên 7 câu hỏi (QK3 – QK7_3), thang điểm 0 – 7 để đảm bảo khả năng so sánh quốc tế.",
              ],
            ],
          },
          {
            kind: "text",
            text: "7 Chỉ số Tài chính Toàn diện (Financial Inclusion Indicators) trong OECD (2016): Đo bằng biến nhị phân (0 hoặc 1) gồm: (1) Sở hữu sản phẩm thanh toán; (2) Sở hữu sản phẩm tiết kiệm hoặc hưu trí; (3) Sở hữu bảo hiểm; (4) Sở hữu sản phẩm tín dụng; (5) Nhận biết ít nhất 5 sản phẩm tài chính; (6) Có lựa chọn sản phẩm tài chính gần đây; và (7) Dựa vào gia đình/bạn bè để tiết kiệm hoặc trang trải cuộc sống (Nguồn: OECD 2016). Lưu ý: Chi tiết từng câu hỏi mới về tài chính số và công thức tính điểm riêng cho phần tài chính số trong phiên bản 2022 [Nguồn không đề cập] trong các đoạn trích được cung cấp.",
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa / Ứng dụng",
        blocks: [
          {
            kind: "text",
            text: "Bảng 1 của OECD (2016) cung cấp bộ 8 câu hỏi chuẩn (QK2 – QK7c) được sử dụng trực tiếp trong khảo sát thực tế để kiểm tra năng lực tính toán và hiểu biết tài chính của người lớn (Nguồn: OECD 2016):",
          },
          {
            kind: "table",
            rows: [
              [
                "Mã câu",
                "Tình huống / Câu hỏi minh họa (Nguồn: OECD 2016)",
                "Đáp án chuẩn",
                "Tỷ lệ đúng (Chung / OECD)",
              ],
              [
                "QK2",
                "5 anh em được tặng tổng cộng 1.000 USD và chia đều nhau. Mỗi người nhận được bao nhiêu? (Tùy chọn từ 2015, không tính điểm).",
                "200 USD",
                "[Nguồn không đề cập]",
              ],
              [
                "QK3",
                "5 anh em phải đợi 1 năm mới nhận phần chia 1.000 USD, trong khi lạm phát ở mức X%/năm. Sau 1 năm sức mua thay đổi thế nào?",
                "Mua được ít hơn (tùy tỷ lệ lạm phát X)",
                "63% / 66%",
              ],
              [
                "QK4",
                "Bạn cho một người bạn vay 25 USD vào buổi tối và hôm sau bạn đó trả lại đúng 25 USD. Người bạn đã trả bao nhiêu tiền lãi?",
                "0 (Không có lãi)",
                "85% / 89%",
              ],
              [
                "QK5",
                "Gửi 100 USD vào tài khoản tiết kiệm không phí, không thuế với lãi suất đảm bảo 2%/năm, không nộp/rút thêm. Cuối năm thứ nhất có bao nhiêu tiền?",
                "102 USD\n(100 + 100 × 2%)",
                "58% / 65%",
              ],
              [
                "QK6",
                "Tiếp theo QK5: Sau 5 năm, số tiền trong tài khoản sẽ là bao nhiêu (tính cả lãi kép)?",
                "Nhiều hơn 110 USD\n(chỉ tính điểm nếu QK5 đúng)",
                "42% / 48%\n(QK5&6: 30% / 37%)",
              ],
              [
                "QK7a",
                "Đúng/Sai: Một khoản đầu tư có lợi nhuận cao nhiều khả năng cũng đi kèm rủi ro cao.",
                "Đúng (True)",
                "81% / 83%",
              ],
              [
                "QK7b",
                "Đúng/Sai: Lạm phát cao có nghĩa là chi phí sinh hoạt đang tăng nhanh.",
                "Đúng (True)",
                "78% / 81%",
              ],
              [
                "QK7c",
                "Đúng/Sai: Có thể giảm rủi ro đầu tư chứng khoán bằng cách mua nhiều loại cổ phiếu khác nhau.",
                "Đúng (True)",
                "64% / 65%",
              ],
            ],
          },
          {
            kind: "text",
            text: "Ứng dụng thực tiễn từ phát hiện chính sách (OECD 2016): Vì tỷ lệ hiểu về lãi kép (30%–37%) và lập ngân sách (57%–60%) còn thấp, OECD khuyến nghị triển khai giáo dục tài chính sớm trong nhà trường (theo Khuyến nghị 2005 và đánh giá PISA cho học sinh 15 tuổi), đồng thời cung cấp công cụ lập ngân sách thân thiện, thanh toán hóa đơn tự động, bảng so sánh sản phẩm độc lập và khung pháp lý bảo vệ người tiêu dùng để ngăn ngừa bẫy nợ tín dụng chi phí cao (Nguồn: OECD 2016).",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: "Định nghĩa chuẩn (OECD 2020): Năng lực tài chính là sự kết hợp của nhận thức, kiến thức, kỹ năng, thái độ và hành vi để ra quyết định đúng đắn và đạt an sinh tài chính cá nhân (Nguồn: OECD 2022).",
          },
          {
            kind: "bullet",
            text: "Thang điểm tổng thể 21 điểm: Kiến thức (0–7, mục tiêu ≥ 5) + Hành vi (0–9, mục tiêu ≥ 6) + Thái độ (1–5, mục tiêu > 3). Hành vi chiếm tỷ trọng cao nhất (9/21) (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Kết quả trung bình 30 nước (2016): 13,2/21 điểm (OECD: 13,7/21). Chỉ 56% đạt mục tiêu kiến thức, 51% đạt mục tiêu hành vi và 50% đạt mục tiêu thái độ (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Lỗ hổng kiến thức lớn nhất: Lãi kép (chỉ 30% làm đúng đồng thời QK5 & QK6) và đa dạng hóa rủi ro (64% trả lời đúng) (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Quy tắc chấm điểm đặc biệt: Câu lãi kép (QK6) chỉ được tính 1 điểm nếu câu lãi đơn (QK5) đúng; để tiền tự tích tụ trong tài khoản ngân hàng KHÔNG được tính là tiết kiệm chủ động (Nguồn: OECD 2016).",
          },
          {
            kind: "bullet",
            text: "Điểm mới của Bộ công cụ OECD (2022): Khảo sát người trưởng thành 18–79 tuổi; bổ sung Năng lực tài chính số, Tài chính bền vững, An sinh tài chính (5 câu hỏi CFPB), Khả năng chống chịu tài chính và nhận diện lừa đảo tài chính (Nguồn: OECD 2022).",
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "choice",
            prompt:
              "Trong thang điểm Năng lực Tài chính Tổng thể (21 điểm) của OECD/INFE, cấu phần nào chiếm tỷ trọng điểm tối đa cao nhất và vì sao?",
            options: {
              A: "Kiến thức tài chính (7 điểm)",
              B: "Hành vi tài chính (9 điểm)",
              C: "Thái độ tài chính (5 điểm)",
              D: "Tài chính toàn diện (7 điểm)",
            },
            correct: "B",
            explanation:
              "Hành vi tài chính chiếm tối đa 9 / 21 điểm, phản ánh quan điểm rằng an sinh tài chính xuất phát chủ yếu từ hành vi tích cực và giáo dục tài chính cần hướng tới thay đổi hành vi (Nguồn: OECD 2016).",
          },
          {
            kind: "choice",
            prompt:
              "Theo quy tắc chấm điểm của OECD (2016), điều kiện để một người được cộng 1 điểm cho câu hỏi về lãi kép (QK6) là gì?",
            options: {
              A: "Chỉ cần chọn đúng đáp án “Nhiều hơn 110 USD” ở câu QK6.",
              B: "Phải trả lời đúng cả câu QK2 (phép chia) và câu QK6.",
              C: "Phải trả lời đúng câu QK6 VÀ trả lời đúng câu tính lãi đơn (QK5).",
              D: "Phải có tài khoản tiết kiệm thực tế tại ngân hàng.",
            },
            correct: "C",
            explanation:
              "Để loại trừ yếu tố đoán mò, điểm cho QK6 (lãi kép) chỉ được tính khi người trả lời làm đúng đồng thời QK5 (lãi đơn 102 USD) (Nguồn: OECD 2016, Bảng 31).",
          },
          {
            kind: "choice",
            prompt:
              "Trong khảo sát OECD (2016) trên 30 quốc gia, nhận định nào sau đây ĐÚNG về chênh lệch giới tính?",
            options: {
              A: "Nam giới đạt mục tiêu tối thiểu cao hơn nữ giới ở cả kiến thức, hành vi và thái độ.",
              B: "Nữ giới đạt tỷ lệ cao hơn nam giới về kiến thức tài chính (61% so với 51%).",
              C: "Nam giới có tỷ lệ đạt mục tiêu kiến thức cao hơn nữ giới (61% so với 51%), nhưng nữ giới đạt mục tiêu thái độ tài chính cao hơn nam giới (53% so với 47%).",
              D: "Không có bất kỳ sự khác biệt giới tính nào ở tất cả 30 quốc gia.",
            },
            correct: "C",
            explanation:
              "Nam giới vượt trội về tỷ lệ đạt mục tiêu kiến thức (61% so với 51% chung; 69% so với 56% ở OECD), hành vi không khác biệt có ý nghĩa thống kê sau khi kiểm soát biến nền, còn nữ giới đạt mục tiêu thái độ cao hơn (53% so với 47%) (Nguồn: OECD 2016).",
          },
          {
            kind: "choice",
            prompt:
              "Nội dung nào sau đây là điểm mở rộng mới được đưa vào Bộ công cụ OECD/INFE phiên bản 2022 so với phiên bản 2015/2016?",
            options: {
              A: "Câu hỏi về năng lực tài chính số, tài chính bền vững và 5 câu hỏi an sinh tài chính của CFPB.",
              B: "Bổ sung câu hỏi phép chia QK2 vào điểm kiến thức chính thức.",
              C: "Loại bỏ hoàn toàn phần câu hỏi về hành vi và thái độ tài chính.",
              D: "Giới hạn đối tượng khảo sát chỉ từ 15 đến 18 tuổi.",
            },
            correct: "A",
            explanation:
              "Phiên bản OECD (2022) bổ sung câu hỏi về tài chính số, tài chính bền vững, lừa đảo tài chính và tích hợp 5 câu hỏi an sinh tài chính của CFPB (đối tượng khảo sát chuẩn là 18–79 tuổi) (Nguồn: OECD 2022, Mục 1.3 & 2.1).",
          },
          {
            kind: "written",
            prompt:
              "Giải thích hiện tượng “tự tin thái quá” (over-confidence) được phát hiện trong khảo sát OECD (2016) và nêu rủi ro của hiện tượng này đối với người tiêu dùng tài chính.",
            explanation:
              "Tại Brazil, Ba Lan, Nam Phi và Thái Lan, những người tự đánh giá kiến thức tài chính ở mức cao/rất cao lại có điểm số thực tế không cao hơn nhóm tự đánh giá trung bình. Rủi ro là họ dễ tự quyết định các vấn đề tài chính phức tạp mà không tìm kiếm tư vấn hỗ trợ và dễ tin vào những “món hời” thực chất là lừa đảo tài chính (Nguồn: OECD 2016).",
          },
        ],
      },
    ],
  },
  {
    id: "quan-ly-chi-tieu-bang-vi-dien-tu-va-the",
    title: "Quản lý chi tiêu bằng ví điện tử và thẻ",
    sourceTitle:
      "Thanh toán Linh hoạt với Ví điện tử và Quản lý Chi tiêu Cá nhân qua Thẻ",
    source:
      "Tổng hợp từ hai tài liệu nguồn: ví điện tử.pdf (Bài viết của tác giả Hà Linh trên div.gov.vn, ngày 18/06/2025) và VIB - Sử dụng thẻ quản lý chi tiêu.pdf (Ngân hàng Quốc tế Việt Nam - VIB).",
    topic: "Thanh toán",
    summary:
      "Tìm hiểu cách thanh toán qua ví và thẻ, theo dõi giao dịch và bảo vệ tài khoản.",
    minutes: 15,
    audio: "/audio/lessons/quan-ly-chi-tieu-bang-vi-dien-tu-va-the.m4a",
    audioSeconds: 1264,
    tasteTags: ["relaxed"],
    categoryTags: ["Mua sắm & Phát sinh"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Bài học trang bị kiến thức nền tảng về quy định pháp lý mới nhất đối với dịch vụ ví điện tử tại Việt Nam từ ngày 1/7/2025, kết hợp các phương pháp và công cụ thẻ hỗ trợ kiểm soát ngân sách cá nhân.",
          },
          {
            kind: "bullet",
            text: "Nắm vững các tiện ích nạp, rút, chuyển tiền và thanh toán mới của ví điện tử có hiệu lực từ ngày 1/7/2025 theo Thông tư 40/2024/TT-NHNN (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "Phân biệt được trách nhiệm bảo mật của tổ chức cung ứng dịch vụ (Điều 28, Điều 29 Thông tư 40) và nhận diện các thủ đoạn lừa đảo phổ biến để tự bảo vệ tài khoản ví điện tử và tài khoản ngân hàng (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "Hiểu rõ cơ chế vận hành của các phương pháp kiểm soát chi tiêu truyền thống và hiện đại gồm Phương pháp phong bì, Phương pháp Kakeibo và Phương pháp 10/20/70 (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
          {
            kind: "bullet",
            text: "Biết cách kết hợp phương pháp quản lý chi tiêu với công cụ tài chính phù hợp như thẻ tín dụng VIB Max Card để tối ưu dòng tiền, tận dụng thời gian miễn lãi và hạn chế rủi ro vượt ngân sách (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Bức tranh thị trường ví điện tử và thay đổi từ ngày 1/7/2025",
          },
          {
            kind: "text",
            text: "Theo số liệu của Ngân hàng Nhà nước (NHNN) đến thời điểm 31/3/2025, thị trường Việt Nam đã ghi nhận quy mô sử dụng ví điện tử rộng khắp với 47 tổ chức cung ứng dịch vụ ví điện tử, khoảng 30,27 triệu ví đang hoạt động (tương ứng 65,8% trong tổng số gần 46,01 triệu ví đã được kích hoạt) cùng tổng số dư trên các ví đang hoạt động đạt trên 2,8 nghìn tỷ đồng (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "text",
            text: "Tỷ lệ ví điện tử đang hoạt động = (30,27 triệu ví / 46,01 triệu ví đã kích hoạt) × 100% ≈ 65,8% (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "text",
            text: "Từ ngày 1/7/2025, các quy định mới tại Thông tư 40/2024/TT-NHNN (ban hành ngày 17/7/2024 về hoạt động cung ứng dịch vụ trung gian thanh toán, gọi tắt là Thông tư 40) chính thức có hiệu lực đối với điểm c, điểm đ khoản 1 và điểm b, điểm d khoản 2 Điều 25 cũng như điểm b, điểm d khoản 3 Điều 27. Thay đổi trọng tâm là người dùng có thể nhận và chuyển tiền giữa các ví điện tử khác ngoài hệ thống, chuyển tiền từ ví sang tài khoản ngân hàng và ngược lại mà không nhất thiết phải đi qua tài khoản ngân hàng liên kết, mở rộng dư địa phát triển đặc biệt tại khu vực vùng sâu, vùng xa (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "sub",
            text: "2.2. Quy định sử dụng ví điện tử và tài khoản đảm bảo thanh toán (Thông tư 40)",
          },
          {
            kind: "text",
            text: "Điều 25 Thông tư 40 phân tách rõ hai nhóm giao dịch hợp pháp của chủ ví điện tử là nạp tiền vào ví (Khoản 1) và sử dụng tiền trong ví (Khoản 2), đồng thời Khoản 3 Điều 27 giới hạn chặt chẽ 7 mục đích sử dụng của tài khoản đảm bảo thanh toán mở tại ngân hàng hợp tác nhằm bảo vệ an toàn dòng tiền của khách hàng (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "table",
            rows: [
              [
                "Phạm vi quy định (Thông tư 40)",
                "Các hình thức / Mục đích hợp pháp được phép thực hiện",
              ],
              [
                "Nạp tiền vào ví điện tử\n(Khoản 1 Điều 25)",
                "a) Nộp tiền mặt vào tài khoản đảm bảo thanh toán của tổ chức cung ứng mở tại ngân hàng hợp tác.\nb) Nhận tiền từ tài khoản đồng Việt Nam của chủ ví tại ngân hàng liên kết.\nc) Nhận tiền từ tài khoản đồng Việt Nam mở tại ngân hàng, chi nhánh ngân hàng nước ngoài (trừ điểm b).\nd) Nhận tiền từ ví điện tử khác trong cùng hệ thống.\nđ) Nhận tiền từ ví điện tử khác ngoài hệ thống (hiệu lực từ 1/7/2025).",
              ],
              [
                "Sử dụng ví điện tử\n(Khoản 2 Điều 25)",
                "a) Rút tiền ra khỏi ví về tài khoản đồng Việt Nam tại ngân hàng liên kết.\nb) Chuyển tiền đến tài khoản đồng Việt Nam mở tại ngân hàng, chi nhánh ngân hàng nước ngoài (trừ điểm a).\nc) Chuyển tiền đến ví điện tử khác trong cùng hệ thống.\nd) Chuyển tiền đến ví điện tử khác ngoài hệ thống (hiệu lực từ 1/7/2025).\nđ) Thanh toán hàng hóa, dịch vụ; nộp phí, lệ phí cho các dịch vụ công hợp pháp.",
              ],
              [
                "Tài khoản đảm bảo thanh toán\n(Khoản 3 Điều 27)",
                "Chỉ được sử dụng để: chuyển tiền về tài khoản liên kết/ngân hàng khi rút hoặc chuyển tiền; chuyển giữa tài khoản đảm bảo thanh toán của chính tổ chức hoặc của tổ chức ví khác; thanh toán cho đơn vị chấp nhận thanh toán/dịch vụ công; hoàn trả tiền cho chủ ví theo khoản 4 Điều 25; và rút tiền phí được các bên liên quan khấu trừ trực tiếp theo thỏa thuận chứng minh với ngân hàng hợp tác.",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.3. An ninh, bảo mật và phòng tránh lừa đảo khi dùng ví điện tử",
          },
          {
            kind: "text",
            text: "Hệ thống kiểm soát rủi ro của dịch vụ ví điện tử được thiết lập từ hai phía: nghĩa vụ pháp lý của tổ chức cung ứng dịch vụ và ý thức tự bảo vệ của người dùng (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "Nghĩa vụ của tổ chức cung ứng theo Điều 28 Thông tư 40: Ban hành quy định nội bộ về quản lý rủi ro; thường xuyên cảnh báo thủ đoạn tội phạm và hướng dẫn bảo mật; theo dõi thời hạn hiệu lực giấy tờ tùy thân và thông báo tối thiểu 30 ngày trước ngày hết hiệu lực; tạm dừng giao dịch tại khoản 2 Điều 25 nếu giấy tờ tùy thân hết hiệu lực/hết hạn sử dụng; xác minh lại thông tin nhận biết khách hàng và áp dụng biện pháp theo pháp luật phòng, chống rửa tiền (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "Biện pháp đảm bảo an toàn theo Điều 29 Thông tư 40: Ký hợp đồng với ngân hàng hợp tác phù hợp Giấy phép NHNN; thực hiện quy định tại Điều 9; phối hợp ngân hàng hợp tác đảm bảo khả năng thanh toán tuân thủ Điều 27; ban hành quy định nội bộ ngăn chặn khách hàng sử dụng ví khi chưa liên kết hoặc không còn liên kết với tài khoản đồng Việt Nam hoặc thẻ ghi nợ của chính khách hàng (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "table",
            rows: [
              [
                "Cảnh báo thủ đoạn lừa đảo và 6 nguyên tắc tự bảo vệ (Nguồn: ví điện tử.pdf)\nThủ đoạn phổ biến: Kẻ gian dùng số điện thoại lạ giả danh cán bộ ngân hàng hoặc đại diện ví điện tử lớn (như VNPay, ZaloPay...) tiếp cận qua điện thoại, email, SMS/Zalo để tư vấn rút tiền thẻ tín dụng, vay online, báo trúng thưởng, khảo sát... rồi dụ nạn nhân quét mã QR hoặc bấm vào link giả mạo nhằm đánh cắp họ tên, số CCCD, số tài khoản, mật khẩu, số thẻ và mã OTP. Từ đó chúng tạo tài khoản giả, liên kết ví với tài khoản ngân hàng nạn nhân và rút tiền chiếm đoạt.\n6 nguyên tắc an toàn: (1) Cảnh giác cuộc gọi lạ, tin nhắn/email yêu cầu quét mã QR; (2) Không bấm link lạ, không đăng ký tài khoản/định danh điện tử hộ người khác; (3) Không cung cấp thông tin cá nhân/ngân hàng qua điện thoại, mạng xã hội; (4) Không tải ứng dụng từ URL không chính thống hoặc file APK trên Android; (5) Kiểm tra kỹ trước khi cấp quyền xem màn hình, dữ liệu nhập, điều khiển màn hình; (6) Chủ động đóng/mở tính năng thanh toán trực tuyến trên app ngân hàng.",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.4. Các phương pháp quản lý chi tiêu cá nhân (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf)",
          },
          {
            kind: "text",
            text: "Tài liệu của VIB trình bày các mô hình kiểm soát ngân sách cá nhân theo từng nhóm mục tiêu. Các mục phương pháp trước mục 2.4 trong bài viết gốc không có trong phần trích xuất hiện tại ([Nguồn không đề cập]). Ba phương pháp được ghi nhận đầy đủ hoặc một phần gồm:",
          },
          {
            kind: "table",
            rows: [
              [
                "Phương pháp",
                "Bản chất & Nguồn gốc",
                "Cách thực hiện / Phân nhóm chi tiêu",
              ],
              [
                "Phương pháp phong bì",
                "Cách quản lý chi tiêu truyền thống nhưng hiệu quả cao trong kiểm soát ngân sách cá nhân.",
                "Chia thu nhập vào các phong bì riêng theo từng hạng mục (ăn uống, đi lại, giải trí, mua sắm). Chỉ chi trong phạm vi tiền có sẵn ở từng phong bì; khi hết tiền phải dừng chi cho hạng mục đó đến kỳ thu nhập tiếp theo.",
              ],
              [
                "Phương pháp Kakeibo",
                'Nghệ thuật quản lý tài chính bằng sổ tay ("sổ chi tiêu tài chính gia đình"), do nữ nhà báo Hani Motoko sáng tạo năm 1904 tại Nhật Bản.',
                "Ghi chép thủ công hàng ngày, đề cao sự kiên nhẫn và tỉ mỉ. Phân loại toàn bộ chi tiêu thành 4 nhóm chính: (1) Cần thiết (ăn uống, nhà ở, điện nước, hóa đơn sinh hoạt); (2) Mong muốn (mua sắm, giải trí, du lịch cá nhân); (3) Văn hóa (học tập, sách vở, phát triển bản thân); (4) Phát sinh (ngoài kế hoạch, chi bất ngờ).",
              ],
              [
                "Phương pháp 10/20/70",
                "Biến thể của mô hình 50/30/20, được điều chỉnh nhằm phù hợp hơn với một số nhóm đối tượng.",
                "Tỷ lệ phân bổ chi tiết từng phần 10% – 20% – 70% trong tài liệu gốc bị cắt khỏi đoạn trích: [Nguồn không đề cập]",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.5. Sử dụng thẻ quản lý chi tiêu VIB làm công cụ hỗ trợ",
          },
          {
            kind: "text",
            text: "Nguồn VIB nhấn mạnh việc kết hợp phương pháp quản lý chi tiêu với công cụ hỗ trợ phù hợp như thẻ tín dụng VIB giúp khách hàng nâng cao tính chủ động trong sử dụng thu nhập, kiểm soát dòng tiền hiệu quả theo từng giai đoạn và hạn chế rủi ro vượt ngân sách (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf). Hai sản phẩm được đề cập gồm:",
          },
          {
            kind: "bullet",
            text: "VIB Family Link: Sản phẩm tài chính được thiết kế phù hợp cho nhu cầu chi tiêu trong gia đình Việt. Thông số chi tiết về hạn mức, miễn lãi và ưu đãi không có trong phần trích xuất: [Nguồn không đề cập] (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
          {
            kind: "bullet",
            text: "Thẻ tín dụng VIB Max Card: Dòng thẻ tín dụng thế hệ mới cho phép chủ động chọn gói hội viên và linh hoạt điều chỉnh quyền lợi theo từng nhu cầu chi tiêu với các thông số: số ngày miễn lãi lên đến 55 ngày; hạn mức tín dụng linh hoạt tùy hồ sơ tín dụng; cho phép chọn 1 trong 4 gói hội viên (Starter, Plus, Pro, Elite) thay đổi theo chu kỳ sử dụng; hoàn tiền đến 10% cho các danh mục chi tiêu lựa chọn, tổng hoàn tiền lên đến 18 triệu VNĐ/năm (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa / Ứng dụng",
        blocks: [
          {
            kind: "text",
            text: "Hai tài liệu nguồn không đưa ra bài tập tính toán số tiền cụ thể theo thu nhập hàng tháng ([Nguồn không đề cập]), nhưng cung cấp các tình huống ứng dụng và danh mục phân loại thực tế sau:",
          },
          {
            kind: "bullet",
            text: 'Ứng dụng Phương pháp phong bì trong chi tiêu hàng tháng (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf): Người dùng chia thu nhập vào các phong bì riêng cho 4 nhóm ví dụ là ăn uống, đi lại, giải trí và mua sắm. Khi phong bì "giải trí" đã hết tiền trước cuối tháng, người dùng bắt buộc dừng chi cho hoạt động giải trí cho đến kỳ thu nhập tiếp theo để không vượt ngân sách.',
          },
          {
            kind: "bullet",
            text: "Ứng dụng sổ tay Kakeibo phân loại 4 nhóm chi tiêu (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf): Mỗi khoản chi hàng ngày được ghi chép thủ công vào một trong 4 nhóm: Cần thiết (tiền nhà, điện nước, ăn uống), Mong muốn (du lịch, giải trí), Văn hóa (sách vở, khóa học) và Phát sinh (chi phí bất ngờ ngoài kế hoạch).",
          },
          {
            kind: "bullet",
            text: "Ứng dụng thẻ VIB Max Card theo chu kỳ chi tiêu (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf): Chủ thẻ tận dụng thời gian miễn lãi lên đến 55 ngày và chọn 1 trong 4 gói hội viên (Starter, Plus, Pro, Elite) phù hợp nhu cầu từng giai đoạn để nhận mức hoàn tiền đến 10% (tối đa 18 triệu VNĐ/năm).",
          },
          {
            kind: "bullet",
            text: "Tình huống phòng chống lừa đảo ví điện tử (Nguồn: ví điện tử.pdf): Khi nhận cuộc gọi từ số lạ tự xưng là cán bộ ngân hàng hoặc đại diện ví VNPay, ZaloPay tư vấn rút tiền thẻ tín dụng/vay online/trúng thưởng và yêu cầu quét mã QR hoặc cài file APK trên Android, người dùng phải từ chối thực hiện, không cung cấp số CCCD, mật khẩu hay mã OTP, đồng thời kiểm tra và đóng tính năng thanh toán trực tuyến khi chưa có nhu cầu.",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: "Quy mô ví điện tử tại Việt Nam (31/3/2025): 47 tổ chức cung ứng; ~30,27 triệu ví hoạt động (65,8% trên gần 46,01 triệu ví kích hoạt); tổng số dư trên 2,8 nghìn tỷ đồng (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "Bước ngoặt Thông tư 40/2024/TT-NHNN từ 1/7/2025: Cho phép nạp, nhận và chuyển tiền giữa các ví điện tử khác ngoài hệ thống và chuyển tiền linh hoạt giữa ví với tài khoản ngân hàng không qua tài khoản liên kết (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "An ninh ví điện tử (Điều 28 & 29 Thông tư 40): Báo trước tối thiểu 30 ngày khi giấy tờ tùy thân sắp hết hạn, tạm dừng giao dịch nếu hết hạn và ngăn chặn dùng ví khi chưa/không còn liên kết tài khoản hoặc thẻ ghi nợ (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "6 nguyên tắc tự bảo vệ: Không quét QR/bấm link lạ; không cung cấp CCCD, mật khẩu, OTP qua điện thoại/MXH; không cài file APK không chính thống; kiểm tra quyền điều khiển/xem màn hình; chủ động đóng/mở thanh toán trực tuyến (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "bullet",
            text: "Phương pháp phong bì & Kakeibo (1904): Phong bì giới hạn chi tiêu theo từng nhóm cố định; Kakeibo ghi chép sổ tay hàng ngày theo 4 nhóm: Cần thiết, Mong muốn, Văn hóa, Phát sinh (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
          {
            kind: "bullet",
            text: "Thẻ tín dụng VIB Max Card: Miễn lãi đến 55 ngày, 4 gói hội viên (Starter, Plus, Pro, Elite), hoàn tiền đến 10% (tối đa 18 triệu VNĐ/năm) khi kết hợp cùng kỷ luật ngân sách cá nhân (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "choice",
            prompt:
              "Theo quy định tại Thông tư 40/2024/TT-NHNN có hiệu lực từ ngày 1/7/2025, điểm mới nổi bật nào giúp tăng tính linh hoạt cho người dùng ví điện tử?",
            options: {
              A: "Cho phép mở ví điện tử mà không cần giấy tờ tùy thân.",
              B: "Cho phép nhận tiền và chuyển tiền đến ví điện tử khác ngoài hệ thống, chuyển tiền giữa ví và tài khoản không nhất thiết qua tài khoản liên kết.",
              C: "Cho phép rút tiền mặt trực tiếp tại mọi cây ATM không cần thẻ.",
              D: "Miễn toàn bộ phí giao dịch trên mọi ví điện tử.",
            },
            correct: "B",
            explanation:
              "Từ 1/7/2025, theo Điều 25 Thông tư 40/2024/TT-NHNN, khách hàng được nạp/nhận và chuyển tiền đến ví điện tử khác ngoài hệ thống, chuyển tiền từ ví qua tài khoản và ngược lại mà không nhất thiết qua tài khoản ngân hàng liên kết (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "choice",
            prompt:
              "Theo Điều 28 Thông tư 40, tổ chức cung ứng dịch vụ ví điện tử phải thông báo cho khách hàng tối thiểu bao nhiêu ngày trước ngày hết hiệu lực của giấy tờ tùy thân?",
            options: { A: "7 ngày", B: "15 ngày", C: "30 ngày", D: "60 ngày" },
            correct: "C",
            explanation:
              "Điều 28 Thông tư 40 quy định tổ chức cung ứng phải thông báo tối thiểu 30 ngày trước ngày hết hiệu lực giấy tờ tùy thân và tạm dừng giao dịch tại khoản 2 Điều 25 nếu giấy tờ hết hiệu lực (Nguồn: ví điện tử.pdf).",
          },
          {
            kind: "choice",
            prompt:
              "Trong phương pháp quản lý chi tiêu Kakeibo của Nhật Bản (Hani Motoko, 1904), toàn bộ chi tiêu được phân loại thành 4 nhóm chính nào?",
            options: {
              A: "Thiết yếu, Tiết kiệm, Đầu tư, Từ thiện",
              B: "Cần thiết, Mong muốn, Văn hóa, Phát sinh",
              C: "Cố định, Biến đổi, Khẩn cấp, Hưởng thụ",
              D: "Nhà ở, Ăn uống, Học tập, Giải trí",
            },
            correct: "B",
            explanation:
              "Phương pháp Kakeibo (sáng tạo năm 1904 bởi Hani Motoko) chia chi tiêu thành 4 nhóm: Cần thiết, Mong muốn, Văn hóa và Phát sinh (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
          {
            kind: "choice",
            prompt:
              "Dòng thẻ tín dụng VIB Max Card cung cấp thời gian miễn lãi tối đa và mức tổng hoàn tiền tối đa mỗi năm là bao nhiêu?",
            options: {
              A: "Miễn lãi đến 45 ngày; hoàn tiền đến 12 triệu VNĐ/năm",
              B: "Miễn lãi đến 55 ngày; hoàn tiền đến 18 triệu VNĐ/năm",
              C: "Miễn lãi đến 60 ngày; hoàn tiền đến 20 triệu VNĐ/năm",
              D: "Miễn lãi đến 30 ngày; hoàn tiền đến 10 triệu VNĐ/năm",
            },
            correct: "B",
            explanation:
              "Thẻ tín dụng VIB Max Card có số ngày miễn lãi lên đến 55 ngày, 4 gói hội viên (Starter, Plus, Pro, Elite), hoàn tiền đến 10% và tổng hoàn tiền lên đến 18 triệu VNĐ/năm (Nguồn: VIB - Sử dụng thẻ quản lý chi tiêu.pdf).",
          },
          {
            kind: "written",
            prompt:
              "Kẻ gian thường sử dụng quy trình lừa đảo qua ví điện tử như thế nào và người dùng cần kiểm tra những quyền truy cập nhạy cảm nào trước khi cấp quyền cho ứng dụng trên điện thoại?",
            explanation:
              "Kẻ gian giả danh cán bộ ngân hàng/đại diện ví điện tử gọi điện, nhắn tin hoặc gửi link/mã QR giả mạo để thu thập họ tên, CCCD, số tài khoản, mật khẩu, số thẻ, mã OTP; sau đó tạo tài khoản giả, liên kết ví với tài khoản ngân hàng của nạn nhân để rút tiền chiếm đoạt. Người dùng cần tránh cài file APK không rõ nguồn gốc và kiểm tra kỹ trước khi cấp các quyền xem màn hình, dữ liệu nhập, điều khiển màn hình (Nguồn: ví điện tử.pdf).",
          },
        ],
      },
    ],
  },
  {
    id: "quan-ly-chi-tieu-va-tai-chinh-ca-nhan",
    title: "Quản lý chi tiêu và tài chính cá nhân",
    sourceTitle: "Quản lý Chi tiêu và Tài chính Cá nhân Toàn diện",
    source:
      "Tổng hợp kiến thức chuẩn hóa từ 5 tài liệu nguồn: MoMo, VPBank, VIB, ACB (7 cách quản lý tài chính cá nhân) và ACB (5 cách quản lý chi tiêu cá nhân)",
    topic: "Ngân sách",
    summary:
      "Lập kế hoạch chi tiêu, theo dõi các khoản phát sinh và nhận diện những sai lầm thường gặp.",
    minutes: 15,
    audio: "/audio/lessons/quan-ly-chi-tieu-va-tai-chinh-ca-nhan.m4a",
    audioSeconds: 1195,
    tasteTags: ["relaxed"],
    categoryTags: ["Ăn uống & Nhu yếu phẩm"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Sau khi hoàn thành bài học này, người học sẽ nắm vững các năng lực cốt lõi sau:",
          },
          {
            kind: "bullet",
            text: "Phân biệt chính xác quản lý chi tiêu cá nhân (dòng tiền ngắn hạn) và quản lý tài chính cá nhân (bức tranh dài hạn gồm đầu tư, bảo hiểm, tiết kiệm), đồng thời lý giải được tầm quan trọng qua các số liệu thực tế.",
          },
          {
            kind: "bullet",
            text: "Vận dụng thành thạo 7 phương pháp phân bổ và kiểm soát chi tiêu phổ biến (Pay Yourself First, 50/30/20, 6 chiếc lọ, 10/20/70, phương pháp phong bì, sổ Kakeibo và quy tắc 9-1 của người Do Thái) cùng bảng so sánh điểm khác biệt giữa các nguồn.",
          },
          {
            kind: "bullet",
            text: "Thực hành quy trình lập kế hoạch chi tiêu cá nhân, sử dụng thẻ tín dụng thông minh, đầu tư sinh lời và trang bị bảo hiểm/quỹ bảo hộ.",
          },
          {
            kind: "bullet",
            text: "Áp dụng giải pháp quản lý tài chính đặc thù cho tân sinh viên và nhận diện, phòng tránh 4 sai lầm phổ biến khi bắt đầu quản lý dòng tiền.",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Khái niệm và phân biệt phạm vi quản lý",
          },
          {
            kind: "text",
            text: "Các nguồn tài liệu thống nhất rằng quản lý chi tiêu là bước nền tảng để tiến tới độc lập tài chính, nhưng có sự phân tách rõ giữa phạm vi hẹp (chi tiêu) và phạm vi rộng (tài chính cá nhân):",
          },
          {
            kind: "bullet",
            text: "Quản lý chi tiêu cá nhân (nghĩa hẹp): Là quá trình theo dõi, phân loại và phân bổ số tiền kiếm được vào các khoản chi tiêu trong cuộc sống (ăn uống, đi lại, tiết kiệm, giải trí) một cách có kế hoạch và chủ đích — nói đơn giản là biết tiền đến từ đâu và đang đi về đâu (Nguồn: MoMo). Theo VPBank, quá trình này bao gồm theo dõi, xem xét, đánh giá và điều chỉnh chi tiêu theo tình hình thực tế hàng ngày, hàng tháng hoặc hàng năm, gồm 4 thành phần: lập kế hoạch chi tiêu, lập kế hoạch tiết kiệm, đầu tư vào bảo hiểm cần thiết, và đầu tư tương lai cùng quản lý rủi ro (Nguồn: VPBank).",
          },
          {
            kind: "bullet",
            text: "Quản lý tài chính cá nhân (nghĩa rộng): Là quá trình quản lý và điều chỉnh thu nhập, chi tiêu, đầu tư và tiết kiệm của một cá nhân hoặc hộ gia đình để đạt được mục tiêu tài chính tương lai, bao gồm cả bảo hiểm và lập kế hoạch dài hạn (Nguồn: ACB – 7 cách; MoMo).",
          },
          {
            kind: "sub",
            text: "2.2. Tầm quan trọng và số liệu thực tế",
          },
          {
            kind: "text",
            text: "Thu nhập tăng không đồng nghĩa với tiết kiệm được nhiều hơn nếu thiếu thói quen quản lý dòng tiền. Các nguồn ghi nhận những số liệu và lợi ích then chốt sau:",
          },
          {
            kind: "bullet",
            text: "Thực trạng thu nhập tại Việt Nam: Theo Khảo sát mức sống dân cư năm 2024 của Cục Thống kê (Bộ Tài chính), thu nhập bình quân người Việt đạt 5,4 triệu đồng/người/tháng, tăng 9,1% so với năm 2023, nhưng chi tiêu cũng tăng theo tương ứng (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: "Khoảng trống hành vi quản lý tài chính: Số liệu nội bộ của MoMo cho thấy hơn 90% người dùng có nhu cầu quản lý tài chính cá nhân, nhưng chỉ 8% thực sự làm được có hệ thống; lười và thiếu kiến thức là hai rào cản lớn nhất (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: "6 lợi ích cốt lõi của quản lý tài chính: (1) Đảm bảo tài chính ổn định; (2) Tiết kiệm nhiều tiền hơn và dễ dàng lập mục tiêu tài chính (mua nhà, mua xe, du học); (3) Chủ động tài chính trong mọi tình huống khẩn cấp (tai nạn, bệnh tật, thất nghiệp); (4) Quản lý, hạn chế khoản nợ và tránh nợ xấu; (5) Gia tăng tài sản qua đầu tư; (6) Nâng cao mức sống và sức khỏe tinh thần (Nguồn: ACB – 5 cách; ACB – 7 cách).",
          },
          {
            kind: "sub",
            text: "2.3. Các nguyên tắc cốt lõi và quy trình 3 bước lập kế hoạch",
          },
          {
            kind: "text",
            text: "Phần lớn thất bại trong quản lý chi tiêu đến từ việc bắt đầu sai chỗ chứ không chỉ vì thiếu kỷ luật. MoMo đề xuất 4 nguyên tắc nền tảng:",
          },
          {
            kind: "bullet",
            text: "Chi tiêu ít hơn thu nhập: Tránh để chi tiêu tăng tỷ lệ thuận khi thu nhập tăng (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: 'Đo lường trước khi cắt giảm: Chỉ một tháng ghi chép đủ để thấy rõ tiền đang "rò rỉ" ở đâu (Nguồn: MoMo).',
          },
          {
            kind: "bullet",
            text: "Phân loại chi tiêu thành nhóm rõ ràng: Tách bạch thiết yếu (ăn, ở, đi lại), không thiết yếu (giải trí, mua sắm) và tiết kiệm (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: "Gắn tiền với mục tiêu cụ thể: Mục tiêu định lượng rõ ràng giúp duy trì động lực bền vững hơn mục tiêu chung chung (Nguồn: MoMo).",
          },
          {
            kind: "table",
            rows: [
              [
                "Quy trình 3 bước lập kế hoạch chi tiêu cá nhân (Nguồn: MoMo)\nBước 1 – Xác định thu nhập và chi phí cố định: Ghi ra tổng thu nhập hàng tháng và liệt kê toàn bộ chi phí cố định (tiền thuê nhà, điện nước, học phí, trả góp) để biết phần tiền còn lại cho chi tiêu linh hoạt.\nBước 2 – Phân bổ ngân sách (ví dụ quy tắc 50/30/20): Chia 50% nhu cầu thiết yếu, 30% nhu cầu cá nhân, 20% tiết kiệm và trả nợ; tỷ lệ có thể điều chỉnh nhưng khoản tiết kiệm không được về 0%.\nBước 3 – Theo dõi và điều chỉnh hàng tháng: Cuối mỗi tháng dành 15 phút rà soát các khoản vượt ngân sách và tối ưu cho tháng sau.",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.4. Tổng hợp 7 phương pháp quản lý chi tiêu và tài chính phổ biến",
          },
          {
            kind: "text",
            text: "Các nguồn VPBank và ACB hệ thống hóa 7 phương pháp quản lý chi tiêu hiệu quả. Bảng dưới đây tổng hợp định nghĩa, tỷ lệ phân bổ và lưu ý riêng theo từng nguồn:",
          },
          {
            kind: "table",
            rows: [
              [
                "Phương pháp",
                "Tác giả / Nguồn gốc",
                "Cơ chế & Tỷ lệ phân bổ",
                "Đặc điểm & Lưu ý nguồn",
              ],
              [
                "1. Pay Yourself First\n(Tiết kiệm trước – chi sau)",
                "Phổ biến trong tài chính cá nhân (ACB – 5 cách; VPBank)",
                "Trích trước 10% (VPBank) hoặc 10%–20% (ACB) thu nhập vào tiết kiệm ngay khi nhận lương; số còn lại mới chi tiêu.",
                "Dễ thực hiện, ít tốn thời gian; khả năng sinh lời không cao, cần kiên nhẫn (VPBank).",
              ],
              [
                "2. Quy tắc 50/30/20",
                "Chuyên gia tài chính Elizabeth Warren (ACB – 5 cách; VPBank; MoMo)",
                "• 50%: Nhu cầu cơ bản, thiết yếu\n• 30%: Chi tiêu linh hoạt / không thiết yếu\n• 20%: Tiết kiệm, đầu tư, trả nợ cũ",
                "Linh hoạt điều chỉnh theo hoàn cảnh nhưng chi tiêu không vượt thu nhập và tiết kiệm không về 0% (MoMo).",
              ],
              [
                "3. Phương pháp 6 chiếc lọ",
                "• ACB – 5 cách ghi: Michael E. Gerber (The E-Myth Revisited)\n• VPBank: Không nêu tên tác giả",
                "• VPBank (hình): 55% Thiết yếu / 10% Đầu tư / 10% Tiết kiệm / 10% Phát triển bản thân / 10% Hưởng thụ / 5% Từ thiện\n• VPBank (chữ): Lọ 5 (Đầu tư) ghi 5%\n• ACB – 5 cách: Chi tiêu bắt buộc, Tùy chọn, Tiết kiệm, Học tập, Trả nợ, Đầu tư (không gắn %)",
                "Tách bạch từng mục tiêu cụ thể. Lưu ý sự khác biệt tên gọi lọ và tỷ lệ giữa ACB và VPBank.",
              ],
              [
                "4. Phương pháp 10/20/70",
                "ACB – 5 cách; VPBank",
                "• Theo ACB: 10% Tiết kiệm & đầu tư / 20% Trả nợ & khoản vay / 70% Chi tiêu cơ bản\n• Theo VPBank: 10% Quỹ dự phòng / 20% Phát triển bản thân / 70% Chi tiêu cơ bản",
                "VPBank nhấn mạnh ưu tiên quỹ khẩn cấp trong nhóm 10% và không cần giám sát quá chặt.",
              ],
              [
                "5. Phương pháp phong bì (bìa thư)",
                "ACB – 5 cách; VPBank",
                "Chia tiền mặt vào từng phong bì theo danh mục chi tiêu hàng tháng đã liệt kê sẵn.",
                "Nguyên tắc bắt buộc: Tuyệt đối không rút tiền từ phong bì khác để bù vào phong bì đã hết tiền.",
              ],
              [
                "6. Sổ Kakeibo",
                "Nữ nhà báo Nhật Bản Hani Motoko (năm 1904) (VPBank)",
                "Ghi chép thủ công bằng bút và sổ tay theo 5 bước: ghi khoản chắc chắn chi -> tính mức tiết kiệm -> chia nhóm -> rà soát cắt giảm -> kiểm tra món đồ không phù hợp.",
                'Kakeibo nghĩa là "sổ chi tiêu tài chính", ban đầu dành cho các bà nội trợ Nhật Bản.',
              ],
              [
                "7. Quy tắc 9-1 của người Do Thái",
                "Người Do Thái (VPBank)",
                "Tổng chi phí không vượt quá 90% tổng thu nhập; dành ít nhất 10% để tích lũy riêng.",
                'Bài học cốt lõi: "Đừng bao giờ coi thường đồng tiền mình dành dụm".',
              ],
            ],
          },
          {
            kind: "text",
            text: "Công thức kiểm soát chi tiêu cốt lõi: Tổng chi tiêu thực tế C phải luôn nhỏ hơn tổng thu nhập thực tế I (C < I), hay nói cách khác khoản tiết kiệm S = I - C > 0 (Nguồn: MoMo; VIB; Quy tắc 9-1 VPBank).",
          },
          {
            kind: "sub",
            text: "2.5. Quản lý tài chính toàn diện: Thẻ tín dụng, Đầu tư và Bảo hiểm",
          },
          {
            kind: "text",
            text: "Bên cạnh phân bổ chi tiêu hàng ngày, nguồn ACB (7 cách) bổ sung các trụ cột tài chính cá nhân nâng cao:",
          },
          {
            kind: "bullet",
            text: "Sử dụng thẻ tín dụng thông minh: Đặt giới hạn chi tiêu cho thẻ; dùng thẻ thanh toán hóa đơn; tận dụng tích lũy điểm thưởng; và thanh toán dư nợ thẻ tín dụng đúng hạn (Nguồn: ACB – 7 cách).",
          },
          {
            kind: "bullet",
            text: "Quy trình 6 bước đầu tư kinh doanh sinh lời: Chỉ đầu tư cẩn thận bằng số tiền bạn có thể mất theo trình tự: (1) Xác định mục tiêu tài chính -> (2) Tìm hiểu các loại đầu tư (cổ phiếu, trái phiếu...) -> (3) Tìm hiểu rủi ro -> (4) Tìm nguồn thông tin đáng tin cậy -> (5) Lập kế hoạch đầu tư -> (6) Theo dõi và điều chỉnh kế hoạch đầu tư (Nguồn: ACB – 7 cách).",
          },
          {
            kind: "bullet",
            text: "Mua bảo hiểm / quỹ bảo hộ: Mua bảo hiểm nhân thọ hoặc quỹ bảo hộ để bảo vệ tài sản (nhà, xe hơi và các tài sản khác) sau khi tìm hiểu kỹ loại hình phù hợp (Nguồn: ACB – 7 cách).",
          },
          {
            kind: "sub",
            text: "2.6. Quản lý chi tiêu đặc thù cho tân sinh viên",
          },
          {
            kind: "text",
            text: "Tân sinh viên thường đối mặt với 3 thách thức tài chính đặc thù: (1) Tư duy phóng khoáng của thế hệ GenZ dễ dẫn đến chi tiêu quá tay; (2) Đầu tháng tiêu thoải mái, cuối tháng thiếu tiền; (3) Rủi ro mất tiền cọc nếu chọn nhầm phòng trọ trong cao điểm tháng 9–10 (nên cân nhắc ở ký túc xá thời gian đầu) (Nguồn: VIB).",
          },
          {
            kind: "text",
            text: "VIB khuyến nghị 3 giải pháp thực hành cho sinh viên:",
          },
          {
            kind: "bullet",
            text: "Kiểm soát các khoản chi tiêu: Duy trì thói quen ghi chép mọi khoản đã chi để thống kê chính xác thói quen sinh hoạt (Nguồn: VIB).",
          },
          {
            kind: "bullet",
            text: "Sắp xếp chi tiêu theo mức độ cần thiết: Ưu tiên học phí, thuê nhà, xăng xe, tiền ăn trước khi mua sắm, vui chơi; lập bảng tổng hợp trên giấy hoặc Excel đảm bảo chi ra luôn thấp hơn thu vào (Nguồn: VIB).",
          },
          {
            kind: "bullet",
            text: "Dùng ứng dụng ngân hàng hỗ trợ: Sử dụng ứng dụng mobile banking (như MyVIB) để theo dõi thu chi theo ngày, tuần, tháng và cắt giảm khoản không đáng có (Nguồn: VIB).",
          },
          {
            kind: "sub",
            text: "2.7. 4 sai lầm phổ biến cần tránh khi quản lý chi tiêu",
          },
          {
            kind: "bullet",
            text: 'Sai lầm 1 – Không ghi chép, chỉ dựa vào ký ức: Não bộ không được thiết kế để nhớ chính xác từng khoản chi nhỏ, dẫn đến cảm giác "tiền đi đâu mất hết" (Nguồn: MoMo).',
          },
          {
            kind: "bullet",
            text: "Sai lầm 2 – Lập kế hoạch quá phức tạp rồi bỏ cuộc: Ôm đồm đầu tư, bảo hiểm, tiết kiệm cùng lúc ngay từ đầu dễ gây nản; nên bắt đầu đơn giản bằng theo dõi chi tiêu hàng tháng (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: "Sai lầm 3 – Không điều chỉnh kế hoạch khi hoàn cảnh thay đổi: Thu nhập tăng nhưng giữ thói quen cũ sẽ không tiết kiệm được; chi phí cố định tăng (như tiền nhà) cần điều chỉnh ngân sách ngay chứ không chờ cuối năm (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: "Sai lầm 4 – Chỉ quản lý một phần dòng tiền: Chỉ theo dõi tài khoản ngân hàng mà bỏ quên tiền mặt sẽ làm sai lệch bức tranh tài chính toàn diện (Nguồn: MoMo).",
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa / Ứng dụng",
        blocks: [
          {
            kind: "text",
            text: "Dưới đây là các ví dụ định lượng và tình huống ứng dụng được trích xuất trực tiếp từ các nguồn tài liệu (các nguồn không cung cấp bài tập tính toán phân bổ ngân sách chi tiết theo từng mức lương):",
          },
          {
            kind: "bullet",
            text: "Ví dụ 1 – Tác động tích lũy của các khoản chi nhỏ (Subscription): Nếu mỗi tháng chi 49.000 đồng cho Spotify, 79.000 đồng cho YouTube Premium và 99.000 đồng cho một ứng dụng fitness ít sử dụng, tổng chi phí một năm vượt quá 2,7 triệu đồng (chính xác: (49.000 + 79.000 + 99.000) x 12 = 2.724.000 đồng). Khoản chi tưởng nhỏ theo tháng nhưng tạo ra rò rỉ đáng kể theo năm (Nguồn: MoMo).",
          },
          {
            kind: "bullet",
            text: 'Ví dụ 2 – Gắn tiết kiệm với mục tiêu cụ thể: Mục tiêu "Tiết kiệm 5 triệu trong 4 tháng để mua laptop" (tương đương 1,25 triệu đồng/tháng) giúp duy trì kỷ luật bền vững hơn hẳn mục tiêu mơ hồ "cố gắng tiết kiệm nhiều hơn" (Nguồn: MoMo).',
          },
          {
            kind: "bullet",
            text: "Ứng dụng công nghệ tự động hóa ghi chép: Tính năng Quản Lý Chi Tiêu trên MoMo (hơn 3 triệu người dùng) dùng AI tự động ghi nhận và phân loại giao dịch thanh toán QR, chuyển tiền, hóa đơn, đặt ngân sách và cảnh báo sắp vượt hạn mức; tương tự, ứng dụng MyVIB hỗ trợ sinh viên theo dõi thu chi theo ngày/tuần/tháng (Nguồn: MoMo; VIB).",
          },
          {
            kind: "bullet",
            text: "Bài tập phân bổ bảng lương mẫu: [Nguồn không đề cập] — 5 nguồn được chọn không cung cấp bộ bài tập tình huống phân bổ bảng lương mẫu kèm đáp số.",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: "Bản chất: Quản lý chi tiêu tập trung vào dòng tiền ra vào ngắn hạn; quản lý tài chính cá nhân bao quát cả tiết kiệm, đầu tư và bảo hiểm dài hạn.",
          },
          {
            kind: "bullet",
            text: "Thực trạng đáng chú ý: Thu nhập bình quân 2024 đạt 5,4 triệu đồng/tháng (+9,1%), nhưng chỉ 8% người có nhu cầu quản lý tài chính thực hiện được một cách có hệ thống (MoMo).",
          },
          {
            kind: "bullet",
            text: "4 nguyên tắc vàng: Chi ít hơn thu -> Đo lường trước khi cắt giảm -> Phân nhóm rõ ràng -> Gắn mục tiêu cụ thể (ví dụ: 5 triệu/4 tháng).",
          },
          {
            kind: "bullet",
            text: "Bộ 3 phương pháp tỷ lệ kinh điển: 50/30/20 (Elizabeth Warren), 10/20/70 (lưu ý khác biệt giữa ACB và VPBank ở nhóm 10% và 20%), và Quy tắc 9-1 của người Do Thái (chi <= 90% thu nhập).",
          },
          {
            kind: "bullet",
            text: "Phương pháp kỷ luật hành vi: Pay Yourself First (tiết kiệm trước 10%–20%), Phong bì (tuyệt đối không mượn chéo phong bì), và Sổ Kakeibo (Hani Motoko, 1904).",
          },
          {
            kind: "bullet",
            text: "Trụ cột sinh viên & nâng cao: Sinh viên ưu tiên học phí/ăn ở, ở KTX nếu cần, dùng Excel/app ngân hàng; người đi làm chú ý trả nợ thẻ tín dụng đúng hạn, đầu tư 6 bước và mua bảo hiểm bảo hộ.",
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "choice",
            prompt:
              "Theo khảo sát mức sống dân cư năm 2024 và số liệu nội bộ được MoMo trích dẫn, tỷ lệ người có nhu cầu quản lý tài chính cá nhân và tỷ lệ thực sự làm được một cách có hệ thống lần lượt là bao nhiêu?",
            options: {
              A: "80% và 15%",
              B: "Hơn 90% và 8%",
              C: "70% và 20%",
              D: "95% và 10%",
            },
            correct: "B",
            explanation:
              "Hơn 90% người dùng có nhu cầu quản lý tài chính cá nhân nhưng chỉ 8% làm được có hệ thống do lười và thiếu kiến thức (Nguồn: MoMo).",
          },
          {
            kind: "choice",
            prompt:
              "Trong phương pháp 10/20/70, điểm khác biệt giữa cách phân bổ của nguồn ACB (5 cách) và nguồn VPBank nằm ở hai nhóm nào?",
            options: {
              A: "Nhóm 70% chi tiêu cơ bản",
              B: "Nhóm 10% và nhóm 20%",
              C: "Cả 3 nhóm đều giống hệt nhau",
              D: "Chỉ khác nhau ở nhóm 70%",
            },
            correct: "B",
            explanation:
              "Cả hai nguồn đều dành 70% cho chi tiêu cơ bản, nhưng ACB phân bổ 10% tiết kiệm & đầu tư và 20% trả nợ; còn VPBank phân bổ 10% quỹ dự phòng và 20% phát triển bản thân (Nguồn: ACB – 5 cách; VPBank).",
          },
          {
            kind: "choice",
            prompt:
              "Phương pháp quản lý chi tiêu bằng sổ Kakeibo có nguồn gốc từ quốc gia nào và do ai sáng tạo vào năm nào?",
            options: {
              A: "Mỹ – Elizabeth Warren (1990)",
              B: "Nhật Bản – Hani Motoko (1904)",
              C: "Do Thái – Tác giả ẩn danh (1920)",
              D: "Mỹ – Michael E. Gerber (1995)",
            },
            correct: "B",
            explanation:
              'Sổ Kakeibo (nghĩa là "sổ chi tiêu tài chính") do nữ nhà báo Nhật Bản Hani Motoko tạo ra vào năm 1904 (Nguồn: VPBank).',
          },
          {
            kind: "choice",
            prompt:
              "Theo nguồn MoMo, đâu là sai lầm phổ biến xảy ra khi người quản lý chi tiêu chỉ theo dõi dòng tiền qua tài khoản ngân hàng mà bỏ quên tiền mặt?",
            options: {
              A: "Lập kế hoạch quá phức tạp",
              B: "Không điều chỉnh khi hoàn cảnh thay đổi",
              C: "Chỉ quản lý một phần dòng tiền",
              D: "Không ghi chép dựa vào ký ức",
            },
            correct: "C",
            explanation:
              "Chỉ theo dõi qua một kênh như ngân hàng mà quên tiền mặt là Sai lầm 4: Chỉ quản lý một phần dòng tiền (Nguồn: MoMo).",
          },
          {
            kind: "written",
            prompt:
              'Nêu 3 giải pháp quản lý chi tiêu dành cho tân sinh viên được đề xuất trong tài liệu VIB và giải thích vì sao nguyên tắc "không rút tiền từ phong bì khác để bù vào phong bì đã hết" lại quan trọng trong phương pháp phong bì.',
            explanation:
              "(1) 3 giải pháp của VIB gồm: ghi chép kiểm soát khoản chi; sắp xếp chi tiêu theo mức độ cần thiết và lập bảng cân đối (giấy/Excel) đảm bảo chi < thu; sử dụng ứng dụng ngân hàng (như MyVIB) để theo dõi thu chi. (2) Nguyên tắc không mượn chéo phong bì giúp kiểm soát chặt hạn mức từng mục đích, rèn luyện tính kiên nhẫn và tránh phá vỡ kế hoạch ngân sách chung (Nguồn: VIB; ACB – 5 cách; VPBank).",
          },
        ],
      },
    ],
  },
  {
    id: "quan-ly-chi-tieu-va-tiet-kiem-thong-minh",
    title: "Tiết kiệm thông minh và quản lý chi tiêu",
    sourceTitle: "Tiết kiệm Thông minh và Quản lý Chi tiêu Cá nhân Hiệu quả",
    source:
      "Tổng hợp từ 3 tài liệu nguồn: ACB (4 cách tiết kiệm tiền thông minh), ULIS/AIA (15 cách và 3 bước chi tiêu hợp lý trong 1 tháng) và VIB (Quản lý chi tiêu cho sinh viên)",
    topic: "Tiết kiệm",
    summary:
      "So sánh các cách tích lũy và chọn thói quen tiết kiệm phù hợp với sinh hoạt hằng ngày.",
    minutes: 16,
    audio: "/audio/lessons/quan-ly-chi-tieu-va-tiet-kiem-thong-minh.m4a",
    audioSeconds: 1005,
    tasteTags: ["saving"],
    categoryTags: ["Tiết kiệm & Đầu tư"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Sau khi hoàn thành bài học này, người học sẽ nắm được:",
          },
          {
            kind: "bullet",
            text: "Giải thích được tầm quan trọng của việc tiết kiệm sớm và quản lý chi tiêu cá nhân đối với mục tiêu tài chính dài hạn cũng như đời sống sinh viên xa nhà (Nguồn: ACB, VIB).",
          },
          {
            kind: "bullet",
            text: 'Vận dụng được 4 cách tiết kiệm tiền thông minh của ACB, bao gồm nguyên tắc "liệu cơm gắp mắm", sử dụng thẻ tín dụng đúng cách, tư duy kiên trì – thận trọng (tránh bẫy thua lỗ theo thuyết triển vọng và tận dụng lãi kép), và lựa chọn gửi tiết kiệm ngân hàng (Nguồn: ACB).',
          },
          {
            kind: "bullet",
            text: "Thực hành được quy trình 3 bước và các phương pháp chi tiêu hợp lý trong 1 tháng từ ghi chép chi tiêu, lập ngân sách đến theo dõi đối chiếu bằng sổ tay, phần mềm hoặc Excel (Nguồn: ULIS/AIA, VIB).",
          },
          {
            kind: "bullet",
            text: "Nhận diện và phòng tránh được 3 rủi ro tài chính phổ biến ở tân sinh viên (thói quen chi tiêu phóng khoáng của GenZ, mất cân đối đầu tháng – cuối tháng, mất tiền cọc phòng trọ) đồng thời biết cách tận dụng ứng dụng ngân hàng số để kiểm soát thu chi (Nguồn: VIB).",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Tại sao cần tiết kiệm sớm và quản lý chi tiêu?",
          },
          {
            kind: "text",
            text: "Phần lớn nhiều người hiện nay mắc phải tình trạng tiêu lớn hơn nhiều so với thu nhập (Nguồn: ULIS/AIA). Việc thiết lập ý thức tiết kiệm càng sớm càng giúp người học chủ động tài chính và đạt mục tiêu nhanh hơn qua 6 lợi ích cốt lõi (Nguồn: ACB):",
          },
          {
            kind: "bullet",
            text: "Sớm đạt được mục tiêu tài chính: Tích lũy được khoản tiền để đầu tư vào các mục tiêu lớn như mua nhà, mua xe, đi du lịch hoặc tiết kiệm cho hưu trí (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Tránh tình trạng nợ nần: Khi có khoản tiết kiệm nhất định, bạn tránh được việc phải vay tiền và trả lãi suất cao (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Sẵn sàng cho các trường hợp khẩn cấp: Chủ động dùng tiền tiết kiệm giải quyết biến cố thay vì vay mượn hoặc tìm nguồn tài chính khác (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Tăng khả năng đầu tư: Có đủ vốn tích lũy để tham gia các cơ hội đầu tư tiềm năng, gia tăng khả năng sinh lời và tích lũy tài sản (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Hạn chế chi tiêu không cần thiết: Ý thức tiết kiệm giúp kiềm chế mua sắm dư thừa, từ đó tăng tốc độ tích lũy tài sản (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Tâm lý thoải mái, sống yêu đời hơn: Sở hữu khoản tiền nhàn rỗi giúp giảm bớt lo âu, trằn trọc vì nợ nần hoặc hóa đơn sắp đến hạn (Nguồn: ACB).",
          },
          {
            kind: "sub",
            text: "2.2. Bốn cách tiết kiệm tiền thông minh (Nguồn: ACB)",
          },
          {
            kind: "sub",
            text: 'a) Tiết kiệm đều đặn theo nguyên tắc "liệu cơm gắp mắm"',
          },
          {
            kind: "text",
            text: 'Nguyên tắc cốt lõi là "liệu cơm gắp mắm", nghĩa là Chi tiêu luôn phải nhỏ hơn Thu nhập (Chi tiêu < Thu nhập). Thay vì tiêu hết rồi mới tiết kiệm phần dư, chiến thuật hiệu quả nhất là trích một phần thu nhập mỗi tháng để tiết kiệm trước (khoảng 10% – 15% thu nhập ngay khi nhận lương thông qua lệnh chuyển tiền định kỳ trên internet banking), sau đó mới dùng phần còn lại để chi tiêu (Nguồn: ACB).',
          },
          {
            kind: "text",
            text: 'Để bảo vệ sự "nguyên vẹn" của tài khoản tiết kiệm, nguồn ACB khuyến nghị hạn chế truy cập tài khoản bằng cách đặt mật khẩu đăng nhập rất dài, cài đặt nhập từng ký tự thay vì dùng Face ID, vân tay hay lưu tự động; đồng thời đặt nội dung mật khẩu gợi nhắc mục tiêu (ví dụ: "Phai tiet kiem de mua xe hoi vao nam 2025").',
          },
          {
            kind: "sub",
            text: "b) Sử dụng thẻ tín dụng thông minh hơn",
          },
          {
            kind: "text",
            text: 'Thẻ tín dụng cung cấp thông tin chi tiết về các khoản chi tiêu, giúp người dùng theo dõi và điều chỉnh thói quen tiêu dùng. Để biến thẻ tín dụng thành công cụ hỗ trợ thay vì "kẻ thù" thao túng tài chính, cần tuân thủ 4 nguyên tắc (Nguồn: ACB):',
          },
          {
            kind: "bullet",
            text: "Luôn thanh toán đầy đủ số tiền khi đến hạn.",
          },
          {
            kind: "bullet",
            text: "Tìm kiếm các chương trình hoàn tiền và khuyến mãi để mua hàng với giá tốt nhất.",
          },
          {
            kind: "bullet",
            text: 'Chọn hạn mức tín dụng phù hợp với ngân sách chi tiêu và khả năng thanh toán hàng tháng để không tiêu quá "lố" dẫn đến bị phạt nếu không trả nợ đúng hạn.',
          },
          {
            kind: "bullet",
            text: "Sử dụng tiền lương để đầu tư và tiết kiệm trước, còn chi tiêu hàng ngày dùng thẻ tín dụng nhằm không bỏ lỡ cơ hội sinh lời từ khoản lương.",
          },
          {
            kind: "sub",
            text: "c) Luôn giữ vững thái độ kiên trì, thận trọng và tận dụng lãi kép",
          },
          {
            kind: "text",
            text: "Trong những năm đầu tích lũy, thua lỗ lớn sẽ tạo ra hệ lụy phục hồi rất nặng nề: nếu thua lỗ 20%, bạn cần kiếm lại 25% để hòa vốn; nếu thua lỗ 50%, bạn phải nỗ lực thu về 100% mới phục hồi trạng thái ban đầu (Nguồn: ACB).",
          },
          {
            kind: "table",
            rows: [
              [
                "Công thức phục hồi vốn sau thua lỗ & Lãi kép (Nguồn: ACB)\n• Tỷ lệ lãi cần thiết để hòa vốn khi lỗ ở mức L (0 < L < 100%):  R_phục hồi = L / (1 − L). Ví dụ: L = 20% ⇒ R = 0,2 / 0,8 = 25%;  L = 50% ⇒ R = 0,5 / 0,5 = 100%.\n• Thuyết triển vọng (Prospect Theory): Con người thường nghiêm trọng hóa khoản lỗ hơn khoản lãi, dẫn đến tâm lý e dè sau thua lỗ và bỏ lỡ cơ hội tốt. Do đó giai đoạn đầu nên ưu tiên kênh thận trọng như gửi tiết kiệm hoặc quỹ chỉ số trái phiếu.\n• Sức mạnh lãi kép: Bổ sung tiền tiết kiệm mới vào vốn tích lũy trước đó và không rút tiền sớm để quá trình tích lũy diễn ra càng lâu càng tốt (Công thức lãi kép chi tiết: [Nguồn không đề cập], nguồn chỉ nêu kết quả minh họa).",
              ],
            ],
          },
          {
            kind: "sub",
            text: "d) Gửi tiền tiết kiệm tại ngân hàng uy tín",
          },
          {
            kind: "text",
            text: "Tiền tệ có đặc điểm giá trị thời gian của tiền (Time Value of Money – TVM), tức là giá trị tăng theo thời gian nhờ lãi suất. Gửi tiền tiết kiệm ngân hàng với khoản tiền nhàn rỗi mang lại 4 lợi ích: Lãi suất (cao hơn tài khoản thanh toán), An toàn (được bảo vệ bởi chính phủ và tổ chức tài chính), Linh hoạt (nhiều kỳ hạn, tại ACB từ 1 đến 36 tháng), và Không cần tự quản lý tiền (Nguồn: ACB).",
          },
          {
            kind: "table",
            rows: [
              [
                "Gói tiết kiệm tại ACB",
                "Đối tượng / Điều kiện",
                "Đặc quyền & Lãi suất nổi bật",
              ],
              [
                "Tiết kiệm Phúc An Lộc",
                "Khách hàng tuổi từ 50+",
                "Lãi suất cao hơn 0,2% so với gửi thông thường; miễn phí cấp giấy xác nhận số dư; tặng thẻ ACB-JCB Debit miễn phí; miễn phí rút tiền tại ATM ACB.",
              ],
              [
                "Tiền gửi Online",
                "Mở sổ từ 1 triệu đồng trên app ACB ONE",
                "Mở/tất toán ngay trên app; tự chọn số ngày gửi với lãi suất ưu đãi hơn 0,2% so với gửi tại quầy.",
              ],
              [
                "Gói tiết kiệm Gia đình Việt",
                "Đăng ký qua ứng dụng ACB ONE",
                "Lãi suất cao lên đến 0,2%/năm; miễn giảm phí khi mở tài khoản thanh toán và thẻ tín dụng.",
              ],
              [
                "Tích lũy tương lai",
                "Khách hàng gửi tích lũy định kỳ",
                "Lãi suất hấp dẫn theo từng khoản gửi và cố định đến ngày đáo hạn; thêm tiền linh hoạt trong kỳ hạn và rút gốc một lần lúc tất toán.",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.3. Các phương pháp và quy trình 3 bước chi tiêu hợp lý trong 1 tháng (Nguồn: ULIS / AIA)",
          },
          {
            kind: "text",
            text: 'Lưu ý về nguồn: Bài viết trên cổng thông tin ULIS (theo nguồn AIA) đặt tiêu đề "15 cách quản lý chi tiêu hợp lý", tuy nhiên nội dung văn bản gốc thực tế trình bày 11 biện pháp cụ thể (4 cách còn lại: [Nguồn không đề cập]). Các biện pháp được nhóm thành 3 trụ cột:',
          },
          {
            kind: "bullet",
            text: "Nhóm kiểm soát và lập kế hoạch: Kiểm soát dòng tiền thu nhập (áp dụng quy tắc 6 chiếc lọ); lên danh sách những thứ cần mua trong 1 tháng để tránh mua ngoài dự định; rèn luyện thói quen theo dõi thu chi hàng ngày qua sổ tay hoặc ứng dụng; sử dụng phần mềm quản lý chi tiêu gia đình như Sổ thu chi Misa, Money Mate, Money Lover (Nguồn: ULIS/AIA).",
          },
          {
            kind: "bullet",
            text: "Nhóm cắt giảm chi phí và thói quen tiêu dùng: Để dành tiền tiết kiệm mỗi tháng bằng cách cắt giảm khoản không cần thiết (uống cafe, mua sắm, gội đầu...); hạn chế vay mượn để tránh trả lãi và tiêu quá mức; tận dụng các đợt khuyến mãi (Black Friday, giảm giá cuối tuần, sàn thương mại điện tử); tắt thiết bị điện nước khi không sử dụng (thay bóng đèn LED); tự tay dọn dẹp nhà cửa và sửa chữa đồ vật thay vì thuê ngoài (Nguồn: ULIS/AIA).",
          },
          {
            kind: "bullet",
            text: "Nhóm gia tăng nguồn lực: Tìm kiếm thêm nguồn thu nhập; đầu tư dài hạn vào lĩnh vực hiểu rõ cơ chế vận hành và sinh lời (Nguồn: ULIS/AIA).",
          },
          {
            kind: "text",
            text: "Quy trình 3 bước chi tiêu hợp lý hơn trong 1 tháng (Nguồn: ULIS/AIA):",
          },
          {
            kind: "table",
            rows: [
              ["Bước thực hiện", "Nội dung hành động cụ thể", "Công cụ gợi ý"],
              [
                "Bước 1: Ghi chép & phân tích (1 tháng)",
                "Phân loại chi tiết khoản chi theo hình thức (tiền mặt, thẻ tín dụng, thẻ ATM...), giữ lại biên lai/hóa đơn. Sau 1 tháng đánh giá khoản tiêu quá mức hoặc chưa hợp lý; có thể áp dụng quy tắc 6 chiếc lọ.",
                "Biên lai, hóa đơn, quy tắc 6 chiếc lọ",
              ],
              [
                "Bước 2: Lên kế hoạch thu chi",
                "Dựa trên kết quả phân tích ở Bước 1 để phân loại các khoản và thiết lập ngân sách cụ thể cho từng mục.",
                "Phần mềm hỗ trợ quản lý chi tiêu",
              ],
              [
                "Bước 3: Theo dõi theo kế hoạch",
                "Phân bổ thu nhập vào các hạng mục theo tỷ lệ phần trăm, đối chiếu với thói quen chi tiêu thực tế xem khoản nào phân bổ quá ít hoặc quá nhiều.",
                "Bảng thống kê Excel",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.4. Quản lý chi tiêu đặc thù cho tân sinh viên (Nguồn: VIB)",
          },
          {
            kind: "text",
            text: "Tài chính của sinh viên phụ thuộc vào gia cảnh và khả năng kiếm từ việc làm thêm. Khi mới rời gia đình đi học xa, tân sinh viên thường đối mặt với 3 thách thức chính (Nguồn: VIB):",
          },
          {
            kind: "bullet",
            text: "Tư duy phóng khoáng của thế hệ GenZ: Tiếp cận công nghệ sớm, hiểu biết nhưng dễ chiều chuộng bản thân dẫn đến mất cân bằng và khó kiểm soát chi tiêu (Nguồn: VIB).",
          },
          {
            kind: "bullet",
            text: "Mất cân đối đầu tháng – cuối tháng: Đầu tháng chi tiêu thoải mái nên cuối tháng hết tiền; cần lập bảng chi tiêu mỗi tháng và luôn để dư một khoản tiền dự phòng (Nguồn: VIB).",
          },
          {
            kind: "bullet",
            text: "Rủi ro tìm phòng trọ mùa nhập học: Tháng 9 và tháng 10 nhu cầu tìm trọ tăng cao; chuyển trọ nhiều lần gây vất vả và có thể mất luôn tiền cọc. Giải pháp là ở ký túc xá nhà trường trong thời gian đầu rồi mới tìm phòng trọ phù hợp (Nguồn: VIB).",
          },
          {
            kind: "text",
            text: "Ba phương pháp giúp tân sinh viên quản lý tài chính hiệu quả (có thể chọn 1 hoặc kết hợp cả 3) (Nguồn: VIB):",
          },
          {
            kind: "table",
            rows: [
              [
                "Phương pháp (VIB)",
                "Cách thực hiện chi tiết",
                "Mục tiêu đạt được",
              ],
              [
                "1. Kiểm soát các khoản chi tiêu",
                "Duy trì thói quen ghi chép lại mọi khoản tiền đã chi để nắm rõ mình đã chi vào những gì.",
                "Thống kê đầy đủ thói quen sinh hoạt, hiểu tình hình tài chính để lên phương án phù hợp.",
              ],
              [
                "2. Sắp xếp theo mức độ cần thiết",
                "Ưu tiên khoản thiết yếu (học phí, thuê nhà, xăng, tiền ăn mỗi ngày...) trước mua sắm, vui chơi; kẻ giấy hoặc dùng Excel lập bảng cân đối ngân sách.",
                "Đảm bảo số tiền chi ra luôn thấp hơn khoản tiền thu vào; rút ra ưu nhược điểm để củng cố kế hoạch.",
              ],
              [
                "3. Dùng ứng dụng hỗ trợ (MyVIB)",
                "Dùng ứng dụng mobile banking MyVIB theo dõi chi tiêu theo ngày, tuần, tháng; có thể mở tài khoản VIB Online không cần đến quầy.",
                "Có cái nhìn tổng quan thu chi, kiểm soát rõ ràng và cắt giảm khoản không đáng có.",
              ],
            ],
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa / Ứng dụng",
        blocks: [
          {
            kind: "bullet",
            text: 'Ví dụ 1: Tích lũy đều đặn hàng tháng và bảo vệ tài khoản (Nguồn: ACB): Nếu tiết kiệm đều đặn 1.000.000 đồng mỗi tháng, sau 1 năm bạn sẽ sở hữu 12.000.000 đồng (tương đương một tháng lương). Bạn cũng có thể quy đổi số tiền này ra số giờ làm việc để nhận ra giá trị của việc tiết kiệm. Khi đặt mật khẩu tài khoản tiết kiệm, nên dùng mật khẩu dài gợi nhắc mục tiêu như "Phai tiet kiem de mua xe hoi vao nam 2025".',
          },
          {
            kind: "bullet",
            text: "Ví dụ 2: Sức mạnh của lãi kép kết hợp tích lũy định kỳ (Nguồn: ACB): Với số vốn ban đầu 100.000.000 đồng, nếu mỗi năm tích lũy thêm 12.000.000 đồng trong suốt 10 năm với lãi suất 10%/năm, tổng số tiền nhận được lên đến 450.000.000 đồng. Ngược lại, nếu chỉ giữ nguyên 100.000.000 đồng ban đầu mà không tiết kiệm đều đặn thêm, sau 10 năm bạn chỉ thu được 260.000.000 đồng (chênh lệch 190.000.000 đồng).",
          },
          {
            kind: "bullet",
            text: "Ví dụ 3: Minh họa phân bổ chi tiêu theo quy tắc 6 chiếc lọ trong 1 tháng (Nguồn: ULIS / AIA): Trong Bước 1 của lộ trình 3 bước, nguồn đưa ra bảng phân bổ mẫu tổng cộng 14.000.000 VNĐ cho 6 hạng mục: Tiền tiêu cần thiết (5.000.000 VNĐ), Tiết kiệm dài hạn (1.500.000 VNĐ), Giáo dục (3.500.000 VNĐ), Tự thưởng bản thân (1.000.000 VNĐ), Từ thiện (1.000.000 VNĐ) và Tự do tài chính (2.000.000 VNĐ).",
          },
          {
            kind: "bullet",
            text: "Ví dụ 4: Ứng dụng xử lý tình huống cho tân sinh viên (Nguồn: VIB): Khi nhập học vào tháng 9 hoặc tháng 10 (cao điểm tìm trọ), thay vì vội vàng thuê phòng ngoài dễ không ưng ý và mất tiền cọc khi chuyển chỗ, tân sinh viên nên chọn ở ký túc xá của nhà trường trong thời gian đầu, đồng thời dùng Excel lập bảng cân đối ngân sách (ưu tiên học phí, tiền ăn, tiền thuê nhà) và theo dõi chi tiêu hàng ngày qua ứng dụng MyVIB.",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: 'Nguyên tắc nền tảng: Luôn giữ Chi tiêu < Thu nhập ("liệu cơm gắp mắm"); trích 10% – 15% thu nhập tiết kiệm ngay khi nhận lương trước khi chi tiêu (Nguồn: ACB, VIB).',
          },
          {
            kind: "bullet",
            text: "Thẻ tín dụng thông minh: Thanh toán đầy đủ đúng hạn, tận dụng hoàn tiền/khuyến mãi, chọn hạn mức vừa sức và dùng lương để tiết kiệm/đầu tư trước khi tiêu bằng thẻ (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Kiên trì & phòng ngừa rủi ro: Tránh thua lỗ lớn giai đoạn đầu (lỗ 20% cần lãi 25% để hòa vốn; lỗ 50% cần lãi 100%); thận trọng trước hiệu ứng tâm lý của thuyết triển vọng và duy trì tích lũy đều để hưởng lãi kép (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Gửi tiết kiệm ngân hàng: Tận dụng giá trị thời gian của tiền (TVM), lựa chọn kỳ hạn linh hoạt (1 – 36 tháng tại ACB) và kênh online để hưởng lãi suất ưu đãi hơn tại quầy +0,2% (Nguồn: ACB).",
          },
          {
            kind: "bullet",
            text: "Lộ trình 3 bước trong 1 tháng: (1) Ghi chép chi tiêu & giữ hóa đơn suốt 1 tháng → (2) Lên kế hoạch ngân sách → (3) Theo dõi đối chiếu bằng Excel hoặc app (Misa, Money Mate, Money Lover) (Nguồn: ULIS/AIA).",
          },
          {
            kind: "bullet",
            text: 'Kỷ luật sinh viên xa nhà: Luôn để dư khoản dự phòng tránh "đầu tháng thoải mái, cuối tháng hết tiền"; ưu tiên ký túc xá đầu khóa để tránh mất cọc trọ; sắp xếp chi tiêu theo thứ tự thiết yếu trước, giải trí sau và theo dõi qua MyVIB (Nguồn: VIB).',
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "choice",
            prompt:
              "Theo nguyên tắc tiết kiệm đều đặn của ACB, ngay khi nhận lương hàng tháng bạn nên thực hiện hành động nào trước tiên?",
            options: {
              A: "Chi tiêu toàn bộ nhu cầu sinh hoạt, cuối tháng còn dư bao nhiêu mới gửi tiết kiệm.",
              B: "Trích khoảng 10% – 15% thu nhập chuyển ngay vào tài khoản tiết kiệm, sau đó mới chi tiêu phần còn lại.",
              C: "Gửi 100% thu nhập vào cổ phiếu ngắn hạn.",
              D: "Mở nhiều thẻ tín dụng để tăng hạn mức chi tiêu.",
            },
            correct: "B",
            explanation:
              'Áp dụng nguyên tắc "liệu cơm gắp mắm", trích 10% – 15% thu nhập ngay khi nhận lương vào tài khoản tiết kiệm qua lệnh định kỳ để đảm bảo kỷ luật tích lũy (Nguồn: ACB – Mục 1).',
          },
          {
            kind: "choice",
            prompt:
              "Nếu một khoản đầu tư bị thua lỗ 50% giá trị ban đầu, bạn cần đạt tỷ suất sinh lời bao nhiêu phần trăm trên phần vốn còn lại để phục hồi trạng thái ban đầu?",
            options: { A: "50%", B: "75%", C: "100%", D: "125%" },
            correct: "C",
            explanation:
              "Theo nguyên tắc phục hồi vốn trong tài liệu ACB, nếu thua lỗ 20% cần kiếm lại 25%, còn nếu thua lỗ 50% phải nỗ lực thu về 100% mới có thể phục hồi (Nguồn: ACB – Mục 3).",
          },
          {
            kind: "choice",
            prompt:
              "Trong quy trình 3 bước giúp chi tiêu hợp lý hơn trong 1 tháng (tài liệu ULIS/AIA), Bước 1 yêu cầu người thực hiện làm gì?",
            options: {
              A: "Chuyển toàn bộ tiền mặt sang tiền gửi có kỳ hạn 36 tháng.",
              B: "Ghi chép chi tiêu hàng ngày, phân loại theo hình thức (tiền mặt, thẻ tín dụng, thẻ ATM...) và giữ hóa đơn suốt 1 tháng để phân tích thói quen.",
              C: "Cắt giảm hoàn toàn mọi khoản chi giáo dục và giải trí.",
              D: "Vay mượn thêm để tăng nguồn thu.",
            },
            correct: "B",
            explanation:
              "Bước 1 là ghi chép chi tiêu hàng ngày, phân loại theo hình thức thanh toán và lưu giữ biên lai/hóa đơn trong 1 tháng để nhận diện khoản chi quá mức trước khi lên kế hoạch ở Bước 2 (Nguồn: ULIS/AIA – 3 bước chi tiêu hợp lý).",
          },
          {
            kind: "choice",
            prompt:
              "Để tránh rủi ro mất tiền cọc và vất vả chuyển nhà trọ nhiều lần vào mùa cao điểm tháng 9 – tháng 10, nguồn VIB khuyên tân sinh viên nên làm gì?",
            options: {
              A: "Ký hợp đồng thuê phòng trọ dài hạn ngay lập tức mà không cần xem phòng.",
              B: "Ở ký túc xá của nhà trường trong thời gian đầu (nếu có thể), sau đó mới tìm phòng trọ phù hợp.",
              C: "Dùng thẻ tín dụng để đặt cọc cùng lúc nhiều phòng trọ.",
              D: "Bỏ qua việc lập ngân sách thuê nhà.",
            },
            correct: "B",
            explanation:
              "Tháng 9 – 10 là cao điểm nhập học nên khó tìm phòng ưng ý; ở ký túc xá thời gian đầu giúp tân sinh viên ổn định sinh hoạt và tránh mất tiền cọc do chuyển trọ (Nguồn: VIB – Mục 1).",
          },
          {
            kind: "written",
            prompt:
              "Trình bày ngắn gọn 4 nguyên tắc sử dụng thẻ tín dụng thông minh (theo ACB) và giải thích vì sao cần sắp xếp các khoản chi tiêu theo mức độ cần thiết (theo VIB).",
            explanation:
              "4 nguyên tắc thẻ tín dụng (ACB): (1) Thanh toán đầy đủ khi đến hạn; (2) Tận dụng hoàn tiền, khuyến mãi; (3) Chọn hạn mức phù hợp ngân sách và khả năng trả nợ; (4) Dùng lương tiết kiệm/đầu tư trước, chi tiêu hàng ngày bằng thẻ sau. Việc sắp xếp chi tiêu theo mức độ cần thiết (VIB) giúp ưu tiên các khoản bắt buộc (học phí, thuê nhà, xăng, tiền ăn) trước mua sắm/vui chơi, đảm bảo tiền chi ra luôn thấp hơn tiền thu vào.",
          },
        ],
      },
    ],
  },
  {
    id: "quy-tac-6-chiec-lo-quan-ly-tai-chinh-ca-nhan",
    title: "Quy tắc 6 chiếc lọ",
    sourceTitle:
      "Quản lý tài chính cá nhân và gia đình theo Quy tắc 6 chiếc lọ (JARS System)",
    source:
      "Tổng hợp từ 6 tài liệu: ACB, HDBank, MoMo, MSB, Techcombank và VPBank",
    topic: "Phân bổ tiền",
    summary:
      "Chia thu nhập vào sáu quỹ cho nhu cầu thiết yếu, tiết kiệm, học tập, hưởng thụ, đầu tư và cho đi.",
    minutes: 14,
    audio: "/audio/lessons/quy-tac-6-chiec-lo-quan-ly-tai-chinh-ca-nhan.m4a",
    audioSeconds: 1226,
    tasteTags: ["balanced"],
    categoryTags: ["Giải trí & Giao lưu"],
    sections: [
      {
        heading: "1. Mục tiêu bài học",
        blocks: [
          {
            kind: "text",
            text: "Sau khi hoàn thành bài học này, người học sẽ nắm được:",
          },
          {
            kind: "bullet",
            text: "Khái niệm và nguồn gốc của Quy tắc 6 chiếc lọ (JARS system) trong quản lý tài chính cá nhân và gia đình.",
          },
          {
            kind: "bullet",
            text: "Cấu trúc, tỷ lệ phân bổ chuẩn (55/10/10/10/10/5) và mục đích sử dụng của từng chiếc lọ tài chính.",
          },
          {
            kind: "bullet",
            text: "Cách lập kế hoạch và tính toán phân bổ thu nhập thực tế vào 6 chiếc lọ cho các mức thu nhập và hoàn cảnh khác nhau (cá nhân, gia đình, sinh viên, người có nợ).",
          },
          {
            kind: "bullet",
            text: "Ưu điểm, hạn chế, các lỗi thường gặp và nguyên tắc kỷ luật để duy trì phương pháp hiệu quả trong dài hạn.",
          },
        ],
      },
      {
        heading: "2. Kiến thức cốt lõi",
        blocks: [
          {
            kind: "sub",
            text: "2.1. Khái niệm, nguồn gốc và bản chất của Quy tắc 6 chiếc lọ",
          },
          {
            kind: "bullet",
            text: 'Định nghĩa: Quy tắc 6 chiếc lọ (còn gọi là JARS system, 6 hũ tài chính hoặc 6 lọ tài chính) là phương pháp quản lý tài chính cá nhân dựa trên việc phân chia toàn bộ thu nhập thực tế hàng tháng thành 6 quỹ riêng biệt (gọi là "lọ"), trong đó mỗi lọ đại diện cho một mục đích sử dụng cụ thể nhằm đảm bảo tài chính cân bằng và phát triển lâu dài (Nguồn: HDBank, MoMo, Techcombank, VPBank).',
          },
          {
            kind: "bullet",
            text: "Nguồn gốc: Phương pháp này do tác giả T. Harv Eker đề xuất và giới thiệu trong cuốn sách nổi tiếng Bí mật tư duy triệu phú (Secrets of the Millionaire Mind) — cũng được một số nguồn dịch là Bí mật triệu phú hoặc Từ Nghèo Đến Giàu (Nguồn: ACB, HDBank, Techcombank, VPBank).",
          },
          {
            kind: "bullet",
            text: "Nguyên tắc nền tảng:",
          },
          {
            kind: "bullet",
            text: "Tỷ lệ phân chia được tính trực tiếp trên tổng thu nhập thực tế hàng tháng và không quy định mức thu nhập tối thiểu hay tối đa (Nguồn: MoMo, VPBank).",
          },
          {
            kind: "bullet",
            text: "T. Harv Eker nhấn mạnh rằng số tiền bắt đầu nhiều hay ít không quan trọng bằng việc phân chia số tiền đó một cách thông minh vào 6 chiếc lọ (Nguồn: VPBank).",
          },
          {
            kind: "bullet",
            text: "Phương pháp giúp tách bạch rõ ràng giữa nhu cầu chi tiêu hiện tại (ăn, ở, đi lại) và các mục tiêu dài hạn (tiết kiệm, đầu tư, học tập, dự phòng) (Nguồn: MoMo).",
          },
          {
            kind: "sub",
            text: "2.2. Công thức phân bổ tổng quát",
          },
          {
            kind: "text",
            text: "Gọi I là tổng thu nhập thực tế hàng tháng (bao gồm tiền lương chính, thu nhập từ công việc phụ, tiền lời đầu tư và các nguồn thu khác). Số tiền phân bổ vào từng lọ Aₖ được xác định theo công thức tỷ lệ phần trăm chuẩn (Nguồn: HDBank, Techcombank):",
          },
          {
            kind: "table",
            rows: [
              [
                "Công thức phân bổ thu nhập vào 6 chiếc lọ\nAₖ = I × rₖ\nTổng tỷ lệ chuẩn:  r₁ + r₂ + r₃ + r₄ + r₅ + r₆ = 55% + 10% + 10% + 10% + 10% + 5% = 100%",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.3. Chi tiết 6 chiếc lọ tài chính (Tỷ lệ chuẩn)",
          },
          {
            kind: "text",
            text: "Hơn một nửa thu nhập (55%) được dành cho nhu cầu thiết yếu hàng ngày, trong khi 45% còn lại được chia đều cho tích lũy tương lai, phát triển bản thân, tái tạo năng lượng và đóng góp cộng đồng:",
          },
          {
            kind: "table",
            rows: [
              [
                "STT",
                "Tên chiếc lọ (Ký hiệu)",
                "Tỷ lệ",
                "Mục đích sử dụng chính",
                "Các khoản chi / Kênh tiêu biểu",
              ],
              [
                "1",
                "Chi tiêu cần thiết (NEC)",
                "55%",
                "Đảm bảo các nhu cầu sinh hoạt thiết yếu hàng ngày",
                "Thuê nhà/trả góp, điện, nước, internet, điện thoại, ăn uống, đi lại, nhu yếu phẩm, y tế cơ bản, học phí của con",
              ],
              [
                "2",
                "Tiết kiệm dài hạn (LTS / LTSS)",
                "10%",
                "Tích lũy cho mục tiêu lớn trong tương lai và dự phòng khẩn cấp",
                "Mua nhà, mua xe, kết hôn, sinh con, du lịch, nghỉ hưu; ứng phó khi mất việc, bệnh tật; gửi tiết kiệm có kỳ hạn",
              ],
              [
                "3",
                "Tự do tài chính (FFA) / Đầu tư",
                "10%",
                "Tạo thu nhập thụ động và gia tăng tài sản dài hạn",
                "Gửi tiết kiệm sinh lời, chứng chỉ quỹ, cổ phiếu, trái phiếu, vàng, bất động sản, góp vốn kinh doanh",
              ],
              [
                "4",
                "Giáo dục (EDU)",
                "10%",
                "Đầu tư phát triển bản thân, nâng cao năng lực và cơ hội thu nhập",
                "Khóa học chuyên môn/kỹ năng, mua sách/tài liệu, hội thảo, học ngoại ngữ, học tập của bản thân và con cái",
              ],
              [
                "5",
                "Hưởng thụ (PLAY)",
                "10%",
                "Giải trí, thư giãn, tái tạo năng lượng và duy trì động lực",
                "Du lịch, nghỉ dưỡng, ăn uống nhà hàng, cà phê, xem phim, concert, mua sắm đồ yêu thích, làm đẹp",
              ],
              [
                "6",
                "Từ thiện (GIVE)",
                "5%",
                "Chia sẻ, giúp đỡ người khác và đóng góp cho cộng đồng",
                "Quyên góp quỹ từ thiện, hỗ trợ người thân/bạn bè lúc khó khăn, tham gia hoạt động xã hội, gây quỹ",
              ],
            ],
          },
          {
            kind: "text",
            text: "Ghi chú về thuật ngữ và biến thể giữa các nguồn:",
          },
          {
            kind: "bullet",
            text: "Lọ Tiết kiệm dài hạn được HDBank và VPBank ký hiệu là LTS, còn MSB dùng cả LTS và LTSS. Riêng MoMo tách rõ vai trò Lọ 2: Đầu tư (10%) và Lọ 3: Tiết kiệm và quỹ dự phòng (10%).",
          },
          {
            kind: "bullet",
            text: "Tự do tài chính được VPBank định nghĩa là thời điểm bạn có một cuộc sống đầy đủ như mong muốn mà không cần phụ thuộc vào người khác hoặc không cần làm việc (không còn phụ thuộc vào công việc chính để trang trải cuộc sống). Với lọ PLAY, VPBank lưu ý nên chi tiêu liên tục hàng tháng để giữ cân bằng tinh thần và tạo động lực làm việc.",
          },
          {
            kind: "bullet",
            text: "Biến thể cho tài chính gia đình (Nguồn: ACB): Khi áp dụng cho hộ gia đình, tỷ lệ có thể điều chỉnh linh hoạt quanh mức: Chi tiêu cơ bản 55%–60%, Tiết kiệm dài hạn 5%–10%, Quỹ tự do tài chính 5%–10%, Hưởng thụ 10%, Học tập 10%–15%, Thiện nguyện 5%.",
          },
          {
            kind: "sub",
            text: "2.4. So sánh Quy tắc 6 chiếc lọ và Quy tắc 50/30/20",
          },
          {
            kind: "text",
            text: "Theo nguồn MoMo, điểm khác biệt lớn nhất giữa hai phương pháp nằm ở mức độ chi tiết khi phân bổ thu nhập:",
          },
          {
            kind: "table",
            rows: [
              [
                "Tiêu chí",
                "Quy tắc 6 chiếc lọ (55/10/10/10/10/5)",
                "Quy tắc 50/30/20",
              ],
              [
                "Số nhóm phân bổ",
                "6 nhóm mục đích cụ thể (chi tiêu thiết yếu, tiết kiệm, đầu tư, giáo dục, hưởng thụ, cho đi)",
                "3 nhóm lớn (nhu cầu thiết yếu, nhu cầu cá nhân, tiết kiệm hoặc đầu tư)",
              ],
              [
                "Mức độ chi tiết",
                "Cao; theo dõi riêng biệt từng mục tiêu tài chính (tách bạch đầu tư, học tập, hưởng thụ, thiện nguyện)",
                "Đơn giản, tổng quát hơn",
              ],
              [
                "Đối tượng phù hợp",
                "Người muốn theo dõi và kiểm soát từng mục tiêu tài chính chi tiết",
                "Người muốn một kế hoạch chi tiêu đơn giản",
              ],
            ],
          },
          {
            kind: "sub",
            text: "2.5. Quy trình 3 bước triển khai và công cụ hỗ trợ",
          },
          {
            kind: "text",
            text: "Theo Techcombank và HDBank, việc áp dụng quy tắc gồm 3 bước cơ bản:",
          },
          {
            kind: "bullet",
            text: "Bước 1 – Xác định tổng thu nhập hàng tháng: Tổng hợp toàn bộ lương chính, thu nhập phụ, tiền lời đầu tư và các nguồn thu khác.",
          },
          {
            kind: "bullet",
            text: "Bước 2 – Phân chia thu nhập vào các chiếc lọ: Áp dụng đúng tỷ lệ phần trăm đã chọn cho từng lọ ngay khi nhận thu nhập.",
          },
          {
            kind: "bullet",
            text: 'Bước 3 – Theo dõi và điều chỉnh định kỳ: Duy trì đều đặn hàng tháng, ghi chép chi tiêu để tránh lấn sang quỹ khác. Có thể tận dụng bảng tính (Excel, Google Sheets), ngân hàng số / ví điện tử để tách tiền tự động vào các "lọ", và công cụ nhắc nhở / lịch kiểm tra CIC (nếu đang vay hoặc dùng thẻ tín dụng).',
          },
          {
            kind: "sub",
            text: "2.6. Ưu điểm, hạn chế, lỗi thường gặp và nguyên tắc kỷ luật",
          },
          {
            kind: "bullet",
            text: "Ưu điểm và tầm quan trọng (HDBank, MSB, Techcombank): Đơn giản, dễ áp dụng trên mọi mức thu nhập; kiểm soát chi tiêu khoa học, tránh chi tiêu cảm xúc (nhiều người tiêu tới 70%–80% thu nhập cho nhu cầu hàng ngày); hình thành thói quen tiết kiệm, hạn chế nợ xấu, xây dựng quỹ dự phòng và tạo dòng tiền thụ động; cân bằng giữa tài chính, công việc, phát triển bản thân và hưởng thụ cuộc sống.",
          },
          {
            kind: "bullet",
            text: "Hạn chế (MoMo): Khó áp dụng cứng nhắc đúng tỷ lệ với người có thu nhập thấp hoặc chi phí sinh hoạt tại đô thị lớn quá cao; đòi hỏi kỷ luật cao (nếu thường xuyên lấy tiền từ lọ này bù cho lọ khác, kế hoạch sẽ mất tác dụng); cần điều chỉnh theo từng giai đoạn cuộc sống (độc thân, kết hôn, có con nhỏ, trả góp mua nhà).",
          },
          {
            kind: "bullet",
            text: "Các lỗi thường gặp (MoMo): Chia sai tỷ lệ (quá tay cho lọ hưởng thụ mà bỏ qua đầu tư), không theo dõi thường xuyên, và bỏ qua lọ đầu tư dài hạn.",
          },
          {
            kind: "bullet",
            text: 'Nguyên tắc kỷ luật và kinh nghiệm thực hành (MSB, MoMo, VPBank): Không dùng tiền lọ này cho mục đích lọ khác, không dồn tiền hay mượn tiền giữa các lọ một cách tùy tiện; ưu tiên quỹ dự phòng trước khi tăng tỷ trọng đầu tư; đa dạng hóa danh mục đầu tư ("không bỏ tất cả trứng vào một giỏ"), đánh giá rủi ro trước khi đầu tư; chủ động tạo thêm nguồn thu nhập thụ động để giảm áp lực chi tiêu.',
          },
        ],
      },
      {
        heading: "3. Ví dụ minh họa và Ứng dụng thực tế",
        blocks: [
          {
            kind: "sub",
            text: "3.1. Phân bổ với mức thu nhập 8.000.000 đồng/tháng (Nguồn: HDBank)",
          },
          {
            kind: "text",
            text: "Với tổng thu nhập I = 8.000.000 đồng/tháng (gồm lương chính và thu phụ), phân bổ theo tỷ lệ chuẩn 55/10/10/10/10/5:",
          },
          {
            kind: "bullet",
            text: "Lọ 1 – NEC (55%): 8.000.000 × 55% = 4.400.000 đồng (chi phí thuê nhà, ăn uống, điện nước, xăng xe).",
          },
          {
            kind: "bullet",
            text: "Lọ 2 – LTS (10%): 8.000.000 × 10% = 800.000 đồng (tiết kiệm mục tiêu lớn, phòng ngừa rủi ro). Lưu ý: Bảng in gốc trong tài liệu HDBank có lỗi đánh máy ghi nhầm thành 800.000.000 ở các dòng 10% và 400 ở dòng 5%; giá trị tính đúng theo tỷ lệ trên 8.000.000 đồng là 800.000 đồng và 400.000 đồng.",
          },
          {
            kind: "bullet",
            text: "Lọ 3 – EDU (10%): 800.000 đồng (mua sách, khóa học, phát triển kỹ năng).",
          },
          {
            kind: "bullet",
            text: "Lọ 4 – PLAY (10%): 800.000 đồng (xem phim, ăn uống, du lịch, mua sắm nhỏ).",
          },
          {
            kind: "bullet",
            text: "Lọ 5 – FFA (10%): 800.000 đồng (đầu tư, tiết kiệm có lãi, góp vốn).",
          },
          {
            kind: "bullet",
            text: "Lọ 6 – GIVE (5%): 8.000.000 × 5% = 400.000 đồng (quyên góp, giúp đỡ người thân, cộng đồng).",
          },
          {
            kind: "sub",
            text: "3.2. Phân bổ với mức thu nhập 10.000.000 đồng/tháng (Nguồn: MoMo)",
          },
          {
            kind: "table",
            rows: [
              ["Chiếc lọ", "Tỷ lệ", "Số tiền tham khảo"],
              ["Chi phí sinh hoạt thiết yếu", "55%", "5.500.000 đồng"],
              ["Đầu tư", "10%", "1.000.000 đồng"],
              ["Tiết kiệm và quỹ dự phòng", "10%", "1.000.000 đồng"],
              ["Giáo dục và phát triển bản thân", "10%", "1.000.000 đồng"],
              ["Hưởng thụ cá nhân", "10%", "1.000.000 đồng"],
              ["Cho đi và hoạt động cộng đồng", "5%", "500.000 đồng"],
            ],
          },
          {
            kind: "sub",
            text: "3.3. Phân bổ chi tiết với mức thu nhập 20.000.000 đồng/tháng (Nguồn: Techcombank & MoMo)",
          },
          {
            kind: "text",
            text: "Với thu nhập 20.000.000 đồng/tháng, Techcombank gợi ý chi tiết từng khoản mục (tương đồng với bảng mẫu 20 triệu của MoMo):",
          },
          {
            kind: "bullet",
            text: "Chi tiêu cần thiết (55% – 11.000.000 đồng): Tiền thuê nhà (6 triệu), hóa đơn điện nước (1 triệu), thực phẩm hàng ngày (3 triệu), internet/xăng xe/điện thoại (1 triệu).",
          },
          {
            kind: "bullet",
            text: "Tiết kiệm (10% – 2.000.000 đồng): Gửi vào tài khoản tiết kiệm ngân hàng (2 triệu).",
          },
          {
            kind: "bullet",
            text: "Đầu tư (10% – 2.000.000 đồng): Đầu tư cổ phiếu, chứng chỉ tiền gửi, quỹ đầu tư hoặc bất động sản (2 triệu).",
          },
          {
            kind: "bullet",
            text: "Học tập (10% – 2.000.000 đồng): Tham gia khóa học trực tuyến/workshop (1 triệu), mua sách/tài liệu học tập (1 triệu).",
          },
          {
            kind: "bullet",
            text: "Vui chơi (10% – 2.000.000 đồng): Du lịch/hoạt động giải trí khác (1 triệu), đi ăn nhà hàng/uống cafe/xem concert (1 triệu).",
          },
          {
            kind: "bullet",
            text: "Từ thiện (5% – 1.000.000 đồng): Đóng góp cho người thân gặp khó khăn, tổ chức từ thiện hoặc hoạt động xã hội (1 triệu).",
          },
          {
            kind: "text",
            text: "Mở rộng với thu nhập 30 triệu đồng/tháng (Nguồn: MoMo): Nếu đã có quỹ dự phòng ổn định, có thể tăng tỷ lệ cho lọ đầu tư hoặc tiết kiệm để phục vụ mục tiêu mua nhà, kết hôn, có con thay vì giữ nguyên tỷ lệ ban đầu.",
          },
          {
            kind: "sub",
            text: "3.4. Ứng dụng linh hoạt cho các tình huống đặc biệt (Nguồn: MoMo)",
          },
          {
            kind: "bullet",
            text: "Khi lọ chi tiêu thiết yếu vượt quá 55%: Rà soát cắt giảm khoản chưa thật sự cần thiết; điều chỉnh giảm tạm thời tỷ lệ các lọ khác trong giai đoạn đầu; ưu tiên quỹ dự phòng trước khi tăng đầu tư; tìm cách gia tăng thu nhập.",
          },
          {
            kind: "bullet",
            text: "Đối với sinh viên: Vẫn áp dụng được để tạo thói quen từ sớm, nhưng ưu tiên chi phí học tập, sinh hoạt và một khoản tiết kiệm nhỏ; khi thu nhập ổn định mới chia chuẩn tỷ lệ. Có thể gộp lọ Giáo dục và lọ Đầu tư thành một khoản chung khi thu nhập còn hạn chế.",
          },
          {
            kind: "bullet",
            text: "Đối với người đang có nợ: Ưu tiên các khoản chi thiết yếu và lập kế hoạch trả nợ đúng hạn; sau khi kiểm soát được khoản vay mới tăng dần tỷ lệ cho tiết kiệm và đầu tư.",
          },
        ],
      },
      {
        heading: "4. Tóm tắt nhanh (Cheat Sheet)",
        blocks: [
          {
            kind: "bullet",
            text: "Công thức vàng 6 chiếc lọ (T. Harv Eker): 55% NEC (Thiết yếu) + 10% LTS (Tiết kiệm dài hạn) + 10% FFA (Tự do tài chính/Đầu tư) + 10% EDU (Giáo dục) + 10% PLAY (Hưởng thụ) + 5% GIVE (Từ thiện).",
          },
          {
            kind: "bullet",
            text: "Tính trên thu nhập thực tế: Áp dụng cho mọi mức thu nhập (không có mức tối thiểu hay tối đa), miễn là phân chia ngay khi có thu nhập.",
          },
          {
            kind: "bullet",
            text: 'Nguyên tắc "bất di bất dịch": Không lấy tiền lọ này bù cho lọ khác; chi tiêu đúng mục đích từng lọ.',
          },
          {
            kind: "bullet",
            text: "Thứ tự ưu tiên an toàn: Đảm bảo chi tiêu thiết yếu và quỹ dự phòng trước khi đẩy mạnh tỷ trọng đầu tư.",
          },
          {
            kind: "bullet",
            text: "Lọ PLAY để tiêu, lọ FFA để sinh lời: Chi tiêu lọ Hưởng thụ đều đặn để giữ động lực, còn lọ Tự do tài chính phải được đầu tư sinh lời (đa dạng hóa, không bỏ tất cả trứng vào một giỏ).",
          },
          {
            kind: "bullet",
            text: "Linh hoạt theo hoàn cảnh: Tỷ lệ 55/10/10/10/10/5 là điểm khởi đầu; có thể điều chỉnh theo giai đoạn cuộc sống (sinh viên, gia đình có con nhỏ, đang trả nợ, chi phí đô thị cao) miễn là duy trì kỷ luật theo dõi hàng tháng.",
          },
        ],
      },
      {
        heading: "5. Câu hỏi tự kiểm tra",
        quiz: [
          {
            kind: "choice",
            prompt:
              "Quy tắc 6 chiếc lọ (JARS system) do tác giả nào đề xuất và được giới thiệu trong cuốn sách nào?",
            options: {
              A: "Robert Kiyosaki – Dạy con làm giàu",
              B: "T. Harv Eker – Bí mật tư duy triệu phú (Từ Nghèo Đến Giàu / Bí mật triệu phú)",
              C: "Warren Buffett – Nhà đầu tư thông minh",
              D: "Morgan Housel – Tâm lý học về tiền",
            },
            correct: "B",
            explanation:
              "Quy tắc 6 chiếc lọ (JARS system) do tác giả T. Harv Eker đề xuất, được giới thiệu trong cuốn sách Bí mật tư duy triệu phú (Secrets of the Millionaire Mind) (Nguồn: ACB, HDBank, Techcombank, VPBank).",
          },
          {
            kind: "choice",
            prompt:
              "Theo tỷ lệ chuẩn của Quy tắc 6 chiếc lọ, chiếc lọ Từ thiện (GIVE) và chiếc lọ Giáo dục (EDU) lần lượt chiếm bao nhiêu phần trăm tổng thu nhập?",
            options: {
              A: "10% và 10%",
              B: "5% và 5%",
              C: "5% và 10%",
              D: "10% và 5%",
            },
            correct: "C",
            explanation:
              "Tỷ lệ chuẩn quy định lọ Từ thiện (GIVE) chiếm 5% và lọ Giáo dục (EDU) chiếm 10% tổng thu nhập (Nguồn: HDBank, MoMo, Techcombank, VPBank).",
          },
          {
            kind: "choice",
            prompt:
              "Một người có tổng thu nhập thực tế hàng tháng là 20.000.000 đồng áp dụng đúng tỷ lệ chuẩn. Số tiền phân bổ vào lọ Chi tiêu cần thiết (NEC) và lọ Tiết kiệm dài hạn (LTS) lần lượt là bao nhiêu?",
            options: {
              A: "10.000.000 đồng và 2.000.000 đồng",
              B: "11.000.000 đồng và 2.000.000 đồng",
              C: "11.000.000 đồng và 1.000.000 đồng",
              D: "12.000.000 đồng và 2.000.000 đồng",
            },
            correct: "B",
            explanation:
              "Với thu nhập 20.000.000 đồng, lọ Chi tiêu cần thiết (55%) là 11.000.000 đồng và lọ Tiết kiệm dài hạn (10%) là 2.000.000 đồng (Nguồn: MoMo, Techcombank).",
          },
          {
            kind: "choice",
            prompt:
              "Theo hướng dẫn về quản lý rủi ro trong tài liệu MoMo, khi mới bắt đầu áp dụng và chưa có quỹ dự phòng, người học nên ưu tiên điều gì trước khi tăng tỷ trọng cho lọ Đầu tư?",
            options: {
              A: "Tăng tỷ lệ lọ Hưởng thụ (PLAY) lên 20%",
              B: "Ưu tiên xây dựng quỹ dự phòng (trong lọ Tiết kiệm và quỹ dự phòng)",
              C: "Vay thêm tiền để đầu tư ngay vào cổ phiếu",
              D: "Cắt bỏ hoàn toàn lọ Chi tiêu thiết yếu",
            },
            correct: "B",
            explanation:
              "Nếu chưa có quỹ dự phòng cho các tình huống bất ngờ (mất việc, bệnh tật, sửa chữa tài sản), cần ưu tiên xây dựng quỹ dự phòng trước khi tăng tỷ trọng đầu tư (Nguồn: MoMo).",
          },
          {
            kind: "written",
            prompt:
              "Giải thích sự khác biệt cơ bản về mục đích sử dụng giữa lọ Tiết kiệm dài hạn (LTS) và lọ Tự do tài chính (FFA), đồng thời nêu điểm khác biệt chính giữa Quy tắc 6 chiếc lọ và Quy tắc 50/30/20.",
            explanation:
              "Lọ Tiết kiệm dài hạn (LTS) dùng để tích lũy cho các mục tiêu lớn trong tương lai (mua nhà, mua xe, sinh con, du lịch, nghỉ hưu) và dự phòng khẩn cấp ở kênh an toàn; trong khi lọ Tự do tài chính (FFA) dùng để đầu tư tạo ra nguồn thu nhập thụ động liên tục nhằm tiến tới trạng thái không phụ thuộc vào công việc chính (Nguồn: HDBank, MSB, VPBank). Quy tắc 50/30/20 chia thu nhập thành 3 nhóm tổng quát, còn Quy tắc 6 chiếc lọ chia thành 6 mục đích cụ thể giúp theo dõi chi tiết từng mục tiêu tài chính (Nguồn: MoMo).",
          },
        ],
      },
    ],
  },
];

export const driveLessons: Lesson[] = sources.map((lesson) => ({
  ...lesson,
  sections: lesson.sections.map((section) => ({
    ...section,
    body:
      "quiz" in section
        ? section.quiz
            .map((q) =>
              [
                q.prompt,
                ...(q.kind === "choice" ? Object.values(q.options) : []),
                q.explanation,
              ].join(" "),
            )
            .join(" ")
        : section.blocks
            .map((block) =>
              block.kind === "table" ? block.rows.flat().join(" ") : block.text,
            )
            .join(" "),
  })),
}));
