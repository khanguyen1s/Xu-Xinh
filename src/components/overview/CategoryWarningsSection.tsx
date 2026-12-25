import type { LucideIcon } from "lucide-react";
import { Body, BudgetRow, STITCH_ICONS, Title } from "../ui/index.ts";
import type { CategoryBudgetStatus } from "../../services/budgetService.ts";
import { formatVnd } from "../../utils/format.ts";
import type { Category } from "../../utils/db.ts";

// Cảnh báo ngân sách dùng icon lấy từ bảng ánh xạ Stitch khi có tên tương ứng;
// nhóm không có trong bảng thì để BudgetRow tự dùng icon mặc định theo trạng thái.
const STITCH_CATEGORY_ICONS: Partial<Record<Category, LucideIcon>> = {
  "Nhà ở & Tiện ích": STITCH_ICONS.home,
  "Ăn uống & Nhu yếu phẩm": STITCH_ICONS.restaurant,
  "Di chuyển": STITCH_ICONS.two_wheeler,
  "Giải trí & Giao lưu": STITCH_ICONS.celebration,
  "Học tập": STITCH_ICONS.school,
  "Tiết kiệm & Đầu tư": STITCH_ICONS.savings,
};

interface CategoryWarningsSectionProps {
  warnings: readonly CategoryBudgetStatus[];
}

export function CategoryWarningsSection({
  warnings,
}: CategoryWarningsSectionProps) {
  if (warnings.length === 0) return null;

  return (
    <section
      aria-labelledby="overview-warnings-title"
      className="gap-gutter-md col-span-12 flex flex-col"
    >
      <div className="gap-gutter-xs flex flex-col">
        <Title as="h2" id="overview-warnings-title">
          Cảnh báo ngân sách
        </Title>
        <Body>
          Một số nhóm chi đã chạm ngưỡng cảnh báo hoặc vượt hạn mức tháng này.
        </Body>
      </div>
      <div className="gap-gutter-md grid grid-cols-1 md:grid-cols-2">
        {warnings.map((item) => (
          <div
            key={item.category}
            className="shadow-elevation-2 h-full rounded-xl"
          >
            <BudgetRow
              className="h-full"
              status={item.status.status}
              title={item.category}
              spentText={formatVnd(item.spent)}
              limitText={item.limit !== null ? formatVnd(item.limit) : null}
              percent={
                item.status.spentPercent === null
                  ? undefined
                  : Math.round(item.status.spentPercent)
              }
              label={item.status.label}
              icon={STITCH_CATEGORY_ICONS[item.category]}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
