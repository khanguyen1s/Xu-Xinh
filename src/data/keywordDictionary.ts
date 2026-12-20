/**
 * Xu Xinh – Từ điển từ khóa (lớp phân loại dự phòng cuối, không cần AI)
 *
 * Nguồn: thành viên C (Khánh) – tích hợp vào repo Xu Xinh.
 * Đây là lớp phân loại dự phòng cuối cùng: khi AI lỗi hoặc không có API key
 * thì dùng quy tắc từ khóa để phân loại (Plan.md §5).
 *
 * ⚠ Phải giữ đồng bộ với CATEGORIES / Category trong src/utils/db.ts
 *   (db.ts là nguồn sự thật duy nhất về 11 nhóm cấp 2).
 *
 * Cách dùng:
 *   const { category, matchedKeyword } = classifyByKeywords("tra sua 35k");
 *   // → { category: "Giải trí & Giao lưu", matchedKeyword: "tra sua" }
 *
 * Quy tắc chọn nhóm khi một mô tả khớp nhiều từ khóa:
 *   1. Cụm dài hơn (nhiều từ hơn) thắng: "grab food" (2 từ) > "grab" (1 từ)
 *   2. Bằng số từ → cụm có nhiều ký tự hơn thắng
 *   3. Vẫn bằng → theo CATEGORY_PRIORITY (nhóm đứng trước thắng)
 * Không khớp gì → "Khác".
 */

import type { Category } from "../utils/db.ts";

// ───────────────────────── Nhóm cấp 2 ─────────────────────────

/** Thứ tự ưu tiên khi hai từ khóa hòa nhau (đứng trước = thắng). */
const CATEGORY_PRIORITY: Category[] = [
  "Thanh toán nợ / Trả sau",
  "Tiết kiệm & Đầu tư",
  "Gói đăng ký & Dịch vụ số",
  "Học tập",
  "Sức khỏe",
  "Nhà ở & Tiện ích",
  "Di chuyển",
  "Ăn uống & Nhu yếu phẩm",
  "Giải trí & Giao lưu",
  "Mua sắm & Phát sinh",
  "Khác",
];

// ───────────────────────── Chuẩn hóa chữ ─────────────────────────

/** Chữ thường + bỏ dấu tiếng Việt (giữ nguyên số và dấu . ,). */
function fold(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

/** Chữ thường, bỏ dấu, bỏ ký tự đặc biệt, gộp khoảng trắng. */
export function normalize(input: string): string {
  return fold(input)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Viết tắt / tiếng lóng → dạng đầy đủ (áp dụng theo từng từ, sau khi chuẩn hóa). */
const ALIASES: Record<string, string> = {
  gr: "grab",
  cf: "ca phe",
  cafe: "ca phe",
  caphe: "ca phe",
  ts: "tra sua",
  trasua: "tra sua",
  dt: "dien thoai",
  chatgpt: "chat gpt",
  spaylater: "shopee paylater",
  spay: "shopee pay",
};

const AMOUNT_TOKEN = /^\d+(?:k|tr|trieu|nghin|ngan|vnd|d|dong)?\d*$/;
const UNIT_WORDS = new Set([
  "k",
  "tr",
  "trieu",
  "nghin",
  "ngan",
  "vnd",
  "d",
  "dong",
]);

/**
 * Bỏ số tiền khỏi mô tả để "k", "tr", "50k", "1tr5" không gây nhiễu khi so khớp.
 * "4g", "5g" được giữ lại (không phải số tiền).
 */
function stripAmounts(tokens: string[]): string[] {
  const out: string[] = [];
  let prevWasAmount = false;
  for (const t of tokens) {
    if (AMOUNT_TOKEN.test(t)) {
      prevWasAmount = true;
      continue;
    }
    if (prevWasAmount && UNIT_WORDS.has(t)) {
      continue; // "50 k", "2 trieu"
    }
    prevWasAmount = false;
    out.push(t);
  }
  return out;
}

/** Mô tả thô → chuỗi sẵn sàng để so khớp. */
export function prepare(description: string): string {
  const tokens = normalize(description).split(" ").filter(Boolean);
  const expanded = stripAmounts(tokens).map((t) => ALIASES[t] ?? t);
  return expanded.join(" ");
}

// ───────────────────────── Từ điển ─────────────────────────
// Viết có dấu cho dễ đọc; code sẽ tự chuẩn hóa khi nạp.
// Tránh từ đơn dễ nhầm sau khi bỏ dấu (vd "quan" = quán/quần, "rang" = răng/rang).

const DICTIONARY: Record<Category, string[]> = {
  "Nhà ở & Tiện ích": [
    "tiền trọ",
    "trọ",
    "thuê nhà",
    "tiền nhà",
    "tiền phòng",
    "tiền cọc",
    "tiền điện",
    "điện",
    "tiền nước",
    "điện nước",
    "hóa đơn điện",
    "hóa đơn nước",
    "wifi",
    "internet",
    "cáp quang",
    "tiền mạng",
    "tiền rác",
    "phí quản lý",
    "phí chung cư",
    "gas",
    "bình gas",
    "sửa nhà",
    "giặt ủi",
    "giặt đồ",
    "bóng đèn",
    "vòi nước",
  ],

  "Ăn uống & Nhu yếu phẩm": [
    "cơm",
    "cơm tấm",
    "cơm gà",
    "bún",
    "bún bò",
    "bún chả",
    "phở",
    "mì",
    "mì tôm",
    "hủ tiếu",
    "bánh mì",
    "xôi",
    "cháo",
    "miến",
    "ăn sáng",
    "ăn trưa",
    "ăn tối",
    "ăn uống",
    "ăn vặt",
    "đi chợ",
    "siêu thị",
    "bách hóa xanh",
    "winmart",
    "coopmart",
    "co.op mart",
    "lotte mart",
    "tạp hóa",
    "rau",
    "thịt",
    "gạo",
    "sữa tươi",
    "nước suối",
    "nước ngọt",
    "nước lọc",
    "nước uống",
    "trà đá",
    "nước mía",
    "đặt đồ ăn",
    "sữa chua",
    "nước ép",
    "lẩu",
    "bánh xèo",
    "bánh cuốn",
    "bánh canh",
    "bò né",
    "mì quảng",
    "bún đậu",
    "bún riêu",
    "gà rán",
    "grab food",
    "grabfood",
    "shopee food",
    "shopeefood",
    "gofood",
    "be food",
    "pizza",
    "kfc",
    "lotteria",
    "jollibee",
    "mì cay",
    "xà phòng",
    "dầu gội",
    "kem đánh răng",
    "giấy vệ sinh",
    "bột giặt",
    "nước rửa chén",
    "bánh tráng",
  ],

  "Di chuyển": [
    "grab",
    "grab bike",
    "grabbike",
    "grabcar",
    "be",
    "bebike",
    "be bike",
    "xanhsm",
    "xanhsm bike",
    "gojek",
    "xanh sm",
    "taxi",
    "xe ôm",
    "xe buýt",
    "xe bus",
    "bus",
    "buýt",
    "xăng",
    "đổ xăng",
    "đổ xe",
    "gửi xe",
    "giữ xe",
    "vé xe",
    "xe khách",
    "vé tàu",
    "vé máy bay",
    "metro",
    "vé metro",
    "rửa xe",
    "thay nhớt",
    "nhớt",
    "sửa xe",
    "vá xe",
    "bảo dưỡng xe",
    "thuê xe",
    "phí cầu đường",
  ],

  "Sức khỏe": [
    "thuốc",
    "mua thuốc",
    "nhà thuốc",
    "pharmacity",
    "long châu",
    "khám bệnh",
    "bệnh viện",
    "phòng khám",
    "bác sĩ",
    "nha khoa",
    "nhổ răng",
    "khám răng",
    "niềng răng",
    "khẩu trang",
    "vitamin",
    "bảo hiểm y tế",
    "bhyt",
    "xét nghiệm",
    "tiêm",
    "vắc xin",
    "vaccine",
    "gym",
    "phòng gym",
    "yoga",
    "kính cận",
    "khám mắt",
  ],

  "Học tập": [
    "học phí",
    "tiền học",
    "học",
    "học thêm",
    "gia sư",
    "sách",
    "mua sách",
    "giáo trình",
    "photo tài liệu",
    "photo giáo trình",
    "in tài liệu",
    "in ấn",
    "tài liệu",
    "khóa học",
    "coursera",
    "udemy",
    "ielts",
    "toeic",
    "phí thi",
    "lệ phí thi",
    "đăng ký học phần",
    "đồ án",
    "máy tính casio",
    "vở",
    "văn phòng phẩm",
    "vpp",
    "bút",
    "vở viết",
    "vở ghi",
    "giấy a4",
  ],

  "Giải trí & Giao lưu": [
    "trà sữa",
    "cà phê",
    "trà chanh",
    "trà đào",
    "trà trái cây",
    "highlands",
    "phúc long",
    "the coffee house",
    "starbucks",
    "katinat",
    "cộng cà phê",
    "trung nguyên",
    "xem phim",
    "phim",
    "rạp",
    "cgv",
    "lotte cinema",
    "galaxy cinema",
    "bhd",
    "karaoke",
    "bida",
    "bi a",
    "billiard",
    "nhậu",
    "bia",
    "bia hơi",
    "pub",
    "bar",
    "club",
    "sinh nhật",
    "đi chơi",
    "du lịch",
    "tiệc",
    "party",
    "liên hoan",
    "hẹn hò",
    "đi date",
    "concert",
    "vé concert",
    "bowling",
    "escape room",
    "board game",
    "cắm trại",
    "picnic",
    "đi biển",
    "tour",
    "khách sạn",
    "homestay",
    "đà lạt",
    "vũng tàu",
    "nha trang",
    "phú quốc",
    "sapa",
    "hội an",
    "bà nà",
    "bóng đá",
    "đá bóng",
    "thuê sân",
    "cầu lông",
    "game",
    "nạp game",
    "liên quân",
    "liên minh",
    "steam",
    "bạn bè",
    "net",
  ],

  "Gói đăng ký & Dịch vụ số": [
    "netflix",
    "spotify",
    "youtube",
    "youtube premium",
    "icloud",
    "google one",
    "apple music",
    "apple tv",
    "disney plus",
    "hbo",
    "fpt play",
    "vieon",
    "tv360",
    "zing mp3",
    "nhaccuatui",
    "chat gpt",
    "gpt plus",
    "claude pro",
    "gemini advanced",
    "canva",
    "notion",
    "figma",
    "copilot",
    "adobe",
    "photoshop",
    "microsoft",
    "office",
    "google drive",
    "dropbox",
    "onedrive",
    "vpn",
    "domain",
    "tên miền",
    "hosting",
    "vps",
    "gia hạn gói",
    "gói cước",
    "gói đăng ký",
    "thuê bao",
    "cước điện thoại",
    "nạp điện thoại",
    "nạp tiền điện thoại",
    "viettel",
    "mobifone",
    "vinaphone",
    "sim",
    "4g",
    "5g",
    "data",
  ],

  "Mua sắm & Phát sinh": [
    "shopee",
    "lazada",
    "tiki",
    "tiktok shop",
    "sendo",
    "mua sắm",
    "mua đồ",
    "quần áo",
    "mua quần",
    "mua áo",
    "áo khoác",
    "áo thun",
    "áo sơ mi",
    "quần jean",
    "giày",
    "giày thể thao",
    "mua dép",
    "túi xách",
    "balo",
    "mua váy",
    "váy đầm",
    "mỹ phẩm",
    "son",
    "skincare",
    "nước hoa",
    "phụ kiện",
    "ốp lưng",
    "tai nghe",
    "cáp sạc",
    "sạc",
    "chuột",
    "bàn phím",
    "laptop",
    "điện thoại",
    "máy tính",
    "đồ điện tử",
    "quà tặng",
    "mua quà",
    "quà",
    "quà sinh nhật",
    "mừng cưới",
    "đám cưới",
    "phong bì",
    "kem chống nắng",
    "phát sinh",
    "cắt tóc",
    "làm tóc",
    "uốn tóc",
    "spa",
    "nail",
  ],

  // Chỉ gồm hành động TRẢ nợ. Mua hàng trả sau ghi theo món hàng ngay lúc mua (đúng plan).
  "Thanh toán nợ / Trả sau": [
    "trả nợ",
    "thanh toán nợ",
    "trả tiền vay",
    "tiền vay",
    "trả tiền mượn",
    "trả thẻ tín dụng",
    "thanh toán thẻ tín dụng",
    "thẻ tín dụng",
    "trả shopee paylater",
    "thanh toán shopee paylater",
    "trả paylater",
    "thanh toán paylater",
    "home credit",
    "homecredit",
    "fe credit",
    "kredivo",
    "mcredit",
    "trả góp tháng",
  ],

  "Tiết kiệm & Đầu tư": [
    "tiết kiệm",
    "gửi tiết kiệm",
    "để dành",
    "tích lũy",
    "quỹ khẩn cấp",
    "quỹ dự phòng",
    "heo đất",
    "ống heo",
    "đầu tư",
    "cổ phiếu",
    "chứng khoán",
    "trái phiếu",
    "chứng chỉ quỹ",
    "mua vàng",
    "vàng",
    "bitcoin",
    "btc",
    "crypto",
    "mua coin",
  ],

  // Chỉ để chặn các từ khóa nhóm khác khớp nhầm (vd "mượn tiền" không phải trả nợ).
  Khác: ["cho mượn tiền", "cho bạn mượn tiền"],
};

// ───────────────────────── Biên dịch từ điển ─────────────────────────

interface CompiledKeyword {
  keyword: string; // đã chuẩn hóa
  padded: string; // " keyword " để so khớp theo ranh giới từ
  words: number;
  category: Category;
}

const priorityOf = (c: Category) => CATEGORY_PRIORITY.indexOf(c);

function compile(): CompiledKeyword[] {
  const list: CompiledKeyword[] = [];
  for (const [category, keywords] of Object.entries(DICTIONARY) as [
    Category,
    string[],
  ][]) {
    for (const raw of keywords) {
      const keyword = normalize(raw);
      if (!keyword) continue;
      list.push({
        keyword,
        padded: ` ${keyword} `,
        words: keyword.split(" ").length,
        category,
      });
    }
  }
  // Sắp xếp một lần: cụm nhiều từ → nhiều ký tự → nhóm ưu tiên cao.
  return list.sort(
    (a, b) =>
      b.words - a.words ||
      b.keyword.length - a.keyword.length ||
      priorityOf(a.category) - priorityOf(b.category),
  );
}

const COMPILED = compile();

// ───────────────────────── API chính ─────────────────────────

export interface KeywordResult {
  category: Category;
  /** Từ khóa đã khớp (đã chuẩn hóa), null nếu rơi vào "Khác". Dùng để debug / đo độ chính xác. */
  matchedKeyword: string | null;
}

export function classifyByKeywords(description: string): KeywordResult {
  const text = ` ${prepare(description)} `;
  for (const k of COMPILED) {
    if (text.includes(k.padded)) {
      return { category: k.category, matchedKeyword: k.keyword };
    }
  }
  return { category: "Khác", matchedKeyword: null };
}

/**
 * Kiểm tra từ điển: trả về các từ khóa (đã chuẩn hóa) bị khai báo ở 2 nhóm khác nhau.
 * Dùng trong test để tránh nhập trùng/mâu thuẫn khi thêm từ khóa.
 */
export function findDuplicateKeywords(): {
  keyword: string;
  categories: Category[];
}[] {
  const seen = new Map<string, Set<Category>>();
  for (const k of COMPILED) {
    if (!seen.has(k.keyword)) seen.set(k.keyword, new Set());
    seen.get(k.keyword)!.add(k.category);
  }
  return [...seen.entries()]
    .filter(([, cats]) => cats.size > 1)
    .map(([keyword, cats]) => ({ keyword, categories: [...cats] }));
}

// ───────────────────────── Đọc số tiền viết tắt ─────────────────────────

/**
 * "50k" → 50000, "1tr5" → 1500000, "1.5tr" → 1500000, "2 triệu" → 2000000,
 * "35.000đ" → 35000. Không đọc được → null.
 */
export function parseAmountVN(text: string): number | null {
  const s = fold(text);

  const million = s.match(/(\d+(?:[.,]\d+)?)\s*(?:tr|trieu)(?![a-z])\s*(\d+)?/);
  if (million) {
    let v = Number(million[1].replace(",", ".")) * 1_000_000;
    if (million[2] && !/[.,]/.test(million[1]))
      v += Number("0." + million[2]) * 1_000_000;
    return Math.round(v);
  }

  const thousand = s.match(
    /(\d+(?:[.,]\d+)?)\s*(?:k|nghin|ngan)(?![a-z])\s*(\d+)?/,
  );
  if (thousand) {
    let v = Number(thousand[1].replace(",", ".")) * 1_000;
    if (thousand[2] && !/[.,]/.test(thousand[1]))
      v += Number("0." + thousand[2]) * 1_000;
    return Math.round(v);
  }

  const plain = s.match(/\d{1,3}(?:[.,]\d{3})+|\d+/);
  if (plain) return Number(plain[0].replace(/[.,]/g, ""));

  return null;
}
