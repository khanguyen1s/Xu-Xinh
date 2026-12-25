import {
  CreditCard,
  GraduationCap,
  HeartPulse,
  House,
  Motorbike,
  PartyPopper,
  PiggyBank,
  Shapes,
  ShoppingBag,
  Smartphone,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { Category } from "../../utils/db.ts";

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  "Nhà ở & Tiện ích": House,
  "Ăn uống & Nhu yếu phẩm": Utensils,
  "Di chuyển": Motorbike,
  "Sức khỏe": HeartPulse,
  "Học tập": GraduationCap,
  "Giải trí & Giao lưu": PartyPopper,
  "Gói đăng ký & Dịch vụ số": Smartphone,
  "Mua sắm & Phát sinh": ShoppingBag,
  Khác: Shapes,
  "Thanh toán nợ / Trả sau": CreditCard,
  "Tiết kiệm & Đầu tư": PiggyBank,
};
