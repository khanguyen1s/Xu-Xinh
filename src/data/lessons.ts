import { driveLessons } from "./driveLessons.ts";
import type { Lesson } from "../services/lessonService.ts";

export const LESSONS: Lesson[] = [
  {
    id: "quy-tac-50-30-20",
    title: "Quy tắc 50/30/20",
    summary:
      "Chia thu nhập hằng tháng thành 50% cho nhu cầu thiết yếu, 30% cho mong muốn và 20% cho tiết kiệm, trả nợ.",
    sections: [
      {
        heading: "50% cho nhu cầu thiết yếu",
        body: "Đây là những khoản bắt buộc phải chi để duy trì cuộc sống và việc học: tiền trọ, điện nước, ăn uống cơ bản hằng ngày, đi lại, học phí và tài liệu học tập. Trong Xu Xinh, nhóm này ứng với các khoản thuộc nhóm Thiết yếu và Học tập. Nếu nhóm này vượt quá 50%, bạn nên rà soát lại các khoản cố định trước khi cắt giảm những thứ khác.",
      },
      {
        heading: "30% cho mong muốn",
        body: "Phần này dành cho niềm vui và trải nghiệm như trà sữa, đi chơi cuối tuần, xem phim hay mua sắm đồ dùng chưa thật sự cần gấp. Trong Xu Xinh, đây thường là các khoản thuộc nhóm Linh hoạt như Giải trí & Giao lưu, Gói đăng ký & Dịch vụ số, Mua sắm & Phát sinh. Có hạn mức rõ ràng giúp bạn tận hưởng thoải mái mà không lo lạm vào tiền ăn.",
      },
      {
        heading: "20% cho tiết kiệm và trả nợ",
        body: "Ngay khi có tiền sinh hoạt hoặc lương làm thêm, hãy tách riêng 20% vào quỹ khẩn cấp, mục tiêu cá nhân (mua laptop, đóng học phí) hoặc trả bớt nợ. Trong Xu Xinh, nhóm Nợ & Tích lũy gồm Tiết kiệm & Đầu tư và Thanh toán nợ / Trả sau; tiền tiết kiệm đã ghi nhận được tính vào ngân sách đã dùng và hiển thị riêng với chi tiêu sinh hoạt. Tách tiền trước khi tiêu luôn dễ giữ hơn là đợi cuối tháng mới để dành.",
      },
    ],
    tasteTags: ["balanced"],
    categoryTags: [],
    minutes: 5,
  },
  ...driveLessons,
];
