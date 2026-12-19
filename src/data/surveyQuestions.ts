/**
 * Câu hỏi khảo sát khẩu vị chi tiêu — SEAM NỘI DUNG (thành viên D điền cuối).
 *
 * Bản hiện tại là văn draft theo Plan.md §4 (khung SpendWise: 4 câu bốc đồng
 * tính thuận + 4 câu kỷ luật đảo điểm, thang 1–5). D rà soát lại wording,
 * bổ sung nguồn/thang gốc vào docs/sources.md khi chốt. Logic chấm điểm
 * (đảo điểm, ngưỡng 8–18/19–29/30–40) nằm ở src/services/tasteService.ts —
 * file này chỉ chứa dữ liệu câu hỏi.
 */

export interface LikertOption {
  value: number;
  label: string;
}

// Thang chung: 1 = không bao giờ, 5 = luôn luôn
export const LIKERT_OPTIONS: LikertOption[] = [
  { value: 1, label: "Không bao giờ" },
  { value: 2, label: "Hiếm khi" },
  { value: 3, label: "Thỉnh thoảng" },
  { value: 4, label: "Thường xuyên" },
  { value: 5, label: "Luôn luôn" },
];

export interface SurveyQuestion {
  id: string;
  text: string;
  reversed?: boolean; // câu kỷ luật: tính điểm đảo (6 - điểm chọn)
}

export type TasteAnswers = Record<string, number>;

// TODO(D): chốt wording cuối + nguồn tham chiếu cho báo cáo.
export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  // Bốc đồng (tính điểm thuận)
  { id: "q1", text: "Tôi mua ngay món mình thích." },
  {
    id: "q2",
    text: "Để theo kịp bạn bè, tôi chi cả khi không đủ khả năng.",
  },
  { id: "q3", text: "Tôi lấy việc mua sắm làm phần thưởng cho bản thân." },
  { id: "q4", text: "Tôi chi nhiều hơn số tiền mình có trong tháng." },
  // Kỷ luật (đảo điểm)
  { id: "q5", text: "Tôi lập ngân sách trước mỗi tháng.", reversed: true },
  { id: "q6", text: "Tôi chi đúng theo mức đã đặt ra.", reversed: true },
  { id: "q7", text: "Tôi để dành một phần tiền hàng tháng.", reversed: true },
  { id: "q8", text: "Tôi theo dõi các khoản chi của mình.", reversed: true },
];
