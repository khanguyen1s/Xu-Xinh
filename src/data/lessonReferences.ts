const files = {
  B01: {
    url: "https://acb.com.vn/thu-vien/4-cach-tiet-kiem-tien-thong-minh-giup-ban-gop-gio-thanh-bao",
    title: "ACB – 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão",
    name: "ACB - 4 cách tiết kiệm tiền thông minh giúp bạn góp gió thành bão.pdf",
  },
  B02: {
    url: "https://acb.com.vn/thu-vien/luu-ngay-5-cach-quan-ly-chi-tieu-ca-nhan-hieu-qua-ma-ban-nen-biet",
    title: "ACB – 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết",
    name: "ACB - 5 cách quản lý chi tiêu cá nhân hiệu quả bạn nên biết.pdf",
  },
  B03: {
    url: "https://acb.com.vn/thu-vien/5-kenh-dau-tu-tai-chinh-hieu-qua-cho-sinh-vien",
    title: "ACB – 5 kênh đầu tư tài chính hiệu quả cho sinh viên",
    name: "ACB - 5 kênh đầu tư tài chính hiệu quả cho sinh viên.pdf",
  },
  B04: {
    url: "https://acb.com.vn/thu-vien/nam-gon-7-cach-quan-ly-tai-chinh-ca-nhan-hieu-qua-nhat",
    title: "ACB – 7 cách quản lý tài chính cá nhân hiệu quả nhất",
    name: "ACB - 7 cách quản lý tài chính cá nhân hiệu quả nhất.pdf",
  },
  B05: {
    url: "https://hdbank.com.vn/vi/news/detail/tin-tuc-khac/quy-tac-6-chiec-lo",
    title: "HDBank – Quy tắc 6 chiếc lọ",
    name: "HDBank - Quy tắc 6 chiếc lọ.pdf",
  },
  B06: {
    url: "https://www.momo.vn/tai-chinh/blog/quy-tac-6-chiec-lo-5187",
    title: "MoMo – Quy tắc 6 chiếc lọ",
    name: "MoMo - Quy tắc 6 chiếc lọ.pdf",
  },
  B07: {
    url: "https://www.momo.vn/blog/quan-ly-chi-tieu-ca-nhan-la-gi-bi-quyet-giup-ban-c181dt2570",
    title: "MoMo – Quản lý chi tiêu cá nhân là gì – Bí quyết giúp bạn",
    name: "MoMo - Quản lý chi tiêu cá nhân là gì - Bí quyết giúp bạn.pdf",
  },
  B08: {
    url: "https://www.msb.com.vn/ve-chung-toi/tin-tuc-va-su-kien/quy-tac-6-chiec-lo/",
    title: "MSB – Quy tắc 6 chiếc lọ",
    name: "MSB - Quy tắc 6 chiếc lọ.pdf",
  },
  B09: {
    url: "https://www.msb.com.vn/ve-chung-toi/tin-tuc-va-su-kien/kien-thuc-xu-huong/quan-ly-tai-chinh-ca-nhan/",
    title: "MSB – Xu hướng quản lý tài chính cá nhân",
    name: "MSB - Xu hướng quản lý tài chính cá nhân.pdf",
  },
  B10: {
    url: "https://www.oecd.org/en/publications/oecd-infe-international-survey-of-adult-financial-literacy-competencies_28b3a9c1-en.html",
    title: "OECD (2016) – Khảo sát năng lực tài chính của người lớn",
    name: "OECD (2016) - Khảo sát năng lực tài chính của người lớn.pdf",
  },
  B11: {
    url: "https://www.oecd.org/en/publications/oecd-infe-toolkit-for-measuring-financial-literacy-and-financial-inclusion-2022_cbc4114f-en.html",
    title: "OECD (2022) – Bộ công cụ đo lường tài chính và tài chính toàn diện",
    name: "OECD (2022) - Bộ công cụ đo lường tài chính và tài chính toàn diện.pdf",
  },
  B12: {
    url: "https://techcombank.com/thong-tin/blog/6-chiec-lo-tai-chinh-ca-nhan",
    title: "Techcombank – 6 chiếc lọ tài chính cá nhân",
    name: "Techcombank - 6 chiếc lọ tài chính cá nhân.pdf",
  },
  B14: {
    url: "https://student.ulis.vnu.edu.vn/15-cach-va-3-buoc-giup-ban-chi-tieu-hop-ly-hon-trong-1-thang/",
    title: "ULIS – 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng",
    name: "ULIS - 15 cách và 3 bước giúp bạn chi tiêu hợp lý trong 1 tháng.pdf",
  },
  B15: {
    url: "https://www.vib.com.vn/vn/cam-nang/ngan-hang-so/tien-ich-va-trai-nghiem/quan-ly-chi-tieu-cho-sinh-vien",
    title: "VIB – Quản lý chi tiêu cho sinh viên",
    name: "VIB - Quản lý chi tiêu cho sinh viên.pdf",
  },
  B16: {
    url: "https://www.vib.com.vn/vn/cam-nang/the-tin-dung/su-dung-the/quan-ly-chi-tieu",
    title: "VIB – Sử dụng thẻ quản lý chi tiêu",
    name: "VIB - Sử dụng thẻ quản lý chi tiêu.pdf",
  },
  B17: {
    url: "https://www.vpbank.com.vn/bi-kip-va-chia-se/retail-story-and-tips/savings-category/quy-tac-6-chiec-lo",
    title: "VPBank – Quy tắc 6 chiếc lọ",
    name: "VPBank - Quy tắc 6 chiếc lọ.pdf",
  },
  B18: {
    url: "https://www.vpbank.com.vn/bi-kip-va-chia-se/retail-story-and-tips/savings-category/quan-ly-chi-tieu-ca-nhan",
    title: "VPBank – Quản lý chi tiêu cá nhân",
    name: "VPBank - Quản lý chi tiêu cá nhân.pdf",
  },
  B19: {
    url: "https://div.gov.vn/su-dung-dich-vu-vi-dien-tu-thanh-toan-linh-hoat-va-an-toan",
    title: "Sử dụng dịch vụ ví điện tử thanh toán linh hoạt và an toàn",
    name: "ví điện tử.pdf",
  },
  Bookey: {
    url: "https://www.bookey.app/book/all-your-worth",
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

export function referencesFor(
  id: string,
): { key: string; title: string; name: string; url?: string }[] {
  return (byLesson[id] ?? []).map((key) => ({ ...files[key], key }));
}
