import { CATEGORY_ICONS } from "../expenseMeta.tsx";
import { CATEGORY_CHIP_COLORS } from "../ui/categoryColors.ts";
import { Body, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { CATEGORIES } from "../../utils/db.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

export function CategoryListCard() {
  return (
    <section
      aria-labelledby="nhom-chi-tieu-title"
      className={cn(SETTINGS_CARD_CLASSES, "gap-gutter-md lg:col-span-12")}
    >
      <div className="gap-gutter-sm flex flex-wrap items-start justify-between">
        <div className="gap-gutter-xs flex flex-col">
          <Title as="h2" id="nhom-chi-tieu-title">
            Nhóm chi tiêu
          </Title>
          <Body>Danh sách 11 nhóm chi tiêu mặc định của Xu Xinh (chỉ xem).</Body>
        </div>
        <span className="bg-surface-container-low text-on-surface-variant px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium">
          {CATEGORIES.length} nhóm
        </span>
      </div>
      <ul className="gap-gutter-sm grid sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const chipColors = CATEGORY_CHIP_COLORS[category];
          return (
            <li
              key={category}
              className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex items-center rounded-xl"
            >
              <span
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: chipColors.background,
                  color: chipColors.color,
                }}
                aria-hidden="true"
              >
                <Icon className="size-4.5" />
              </span>
              <span className="text-body-md text-on-surface font-medium">
                {category}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
