export const files = {
  B01: {
    title: "ACB – 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão",
    name: "ACB - 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão.pdf",
  },
  B02: {
    title: "ACB – 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết",
    name: "ACB - 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết.pdf",
  },
  B03: {
    title: "ACB – 5 kênh đầu tư tài chính hiệu quả cho sinh viên",
    name: "ACB - 5 kênh đầu tư tài chính hiệu quả cho sinh viên.pdf",
  },
  B04: {
    title: "ACB – 7 cách quản lý tài chính cá nhân hiệu quả nhất",
    name: "ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất.pdf",
  },
  B05: {
    title: "HDBank – Quy tắc 6 chiếc lọ",
    name: "HDBank - Quy tắc 6 chiếc lọ.pdf",
  },
  B06: {
    title: "MoMo – Quy tắc 6 chiếc lọ",
    name: "MoMo - Quy tắc 6 chiếc lọ.pdf",
  },
  B07: {
    title: "MoMo – Quản lý chi tiêu cá nhân là gì – Bí quyết giúp bạn",
    name: "MoMo - Quản lý chi tiêu cá nhân là gì - Bí quyết giúp bạn.pdf",
  },
  B08: {
    title: "MSB – Quy tắc 6 chiếc lọ",
    name: "MSB - Quy tắc 6 chiếc lọ.pdf",
  },
  B09: {
    title: "MSB – Xu hướng quản lý tài chính cá nhân",
    name: "MSB - Xu hướng quản lý tài chính cá nhân.pdf",
  },
  B10: {
    title: "OECD (2016) – Khảo sát năng lực tài chính của người lớn",
    name: "OECD (2016) - Khảo sát năng lực tài chính của người lớn.pdf",
  },
  B11: {
    title: "OECD (2022) – Bộ công cụ đo lường tài chính và tài chính toàn diện",
    name: "OECD (2022) - Bộ công cụ đo lường tài chính và tài chính toàn diện.pdf",
  },
  B12: {
    title: "Techcombank – 6 chiếc lọ tài chính cá nhân",
    name: "Techcombank - 6 chiếc lọ tài chính cá nhân.pdf",
  },
  B14: {
    title: "ULIS – 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng",
    name: "ULIS - 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng.pdf",
  },
  B15: {
    title: "VIB – Quản lý chi tiêu cho sinh viên",
    name: "VIB - Quản lý chi tiêu cho sinh viên.pdf",
  },
  B16: {
    title: "VIB – Sử dụng thẻ quản lý chi tiêu",
    name: "VIB - Sử dụng thẻ quản lý chi tiêu.pdf",
  },
  B17: {
    title: "VPBank – Quy tắc 6 chiếc lọ",
    name: "VPBank - Quy tắc 6 chiếc lọ.pdf",
  },
  B18: {
    title: "VPBank – Quản lý chi tiêu cá nhân",
    name: "VPBank - Quản lý chi tiêu cá nhân.pdf",
  },
  B19: {
    title: "Sử dụng dịch vụ ví điện tử thanh toán linh hoạt và an toàn",
    name: "ví điện tử.pdf",
  },
  Bookey: {
    title: "Bookey – All Your Worth (bản tóm tắt)",
    name: "All Your Worth.pdf",
  },
};

const byLesson: Record<string, (keyof typeof files)[]> = {
  "quy-tac-50-30-20": ["Bookey", "B16"],
  "bai-hoc-nang-luc-tai-chinh-oecd-va-dau-tu-sinh-vien-acb": ["B10", "B03"],
  "bai-hoc-nang-luc-va-quan-ly-tai-chinh-ca-nhan": ["B10", "B04", "B09"],
  "bai-hoc-oecd-2016-2022-nang-luc-tai-chinh": ["B10", "B11"],
  "quan-ly-chi-tieu-bang-vi-dien-tu-va-the": ["B19", "B16"],
  "quan-ly-chi-tieu-va-tai-chinh-ca-nhan": ["B07", "B18", "B15", "B04", "B02"],
  "quan-ly-chi-tieu-va-tiet-kiem-thong-minh": ["B01", "B14", "B15"],
  "quy-tac-6-chiec-lo-quan-ly-tai-chinh-ca-nhan": [
    "B02",
    "B05",
    "B06",
    "B08",
    "B12",
    "B17",
  ],
};

export function referencesFor(id: string) {
  return (byLesson[id] ?? []).map((key) => ({ ...files[key], key }));
}
