import type { ChangeEvent } from "react";
import { Search } from "lucide-react";
import { CATEGORIES, type Category } from "../../utils/db.ts";
import { formatMonthLabel } from "../../utils/format.ts";

export const ALL_MONTHS = "all";
export const ALL_CATEGORIES = "all";

const SELECT_CLASSES =
  "text-body-md text-on-surface border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary-soft min-h-11 w-full rounded-lg border font-normal transition-colors focus:ring-2 focus:outline-none sm:w-auto";

interface ExpenseFilterBarProps {
  query: string;
  monthFilter: string;
  monthOptions: readonly string[];
  categoryFilter: Category | typeof ALL_CATEGORIES;
  onQueryChange: (value: string) => void;
  onMonthChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onCategoryChange: (value: Category | typeof ALL_CATEGORIES) => void;
}

export function ExpenseFilterBar({
  query,
  monthFilter,
  monthOptions,
  categoryFilter,
  onQueryChange,
  onMonthChange,
  onCategoryChange,
}: ExpenseFilterBarProps) {
  return (
    <div className="border-outline-variant bg-surface-container-lowest p-gutter-md gap-gutter-sm shadow-elevation-2 flex flex-col rounded-2xl border sm:flex-row sm:flex-wrap sm:items-center">
      <label className="relative flex min-w-0 flex-1 items-center sm:min-w-56">
        <span className="sr-only">Tìm kiếm khoản chi</span>
        <Search
          className="text-on-surface-variant left-gutter-md pointer-events-none absolute size-5 shrink-0"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Tìm kiếm khoản chi"
          aria-label="Tìm kiếm khoản chi"
          className="text-body-md text-on-surface border-outline-variant bg-surface-container-lowest py-gutter-sm placeholder:text-on-surface-variant focus:border-primary focus:ring-primary-soft pr-gutter-md min-h-11 w-full rounded-lg border pl-11 font-normal transition-colors focus:ring-2 focus:outline-none"
        />
      </label>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Lọc theo tháng</span>
        <select
          value={monthFilter}
          onChange={onMonthChange}
          aria-label="Lọc theo tháng"
          className={SELECT_CLASSES}
        >
          <option value={ALL_MONTHS}>Tất cả các tháng</option>
          {monthOptions.map((month) => (
            <option key={month} value={month}>
              Tháng {formatMonthLabel(month)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex w-full items-center sm:w-auto">
        <span className="sr-only">Lọc theo nhóm</span>
        <select
          value={categoryFilter}
          onChange={(event) =>
            onCategoryChange(
              event.target.value as Category | typeof ALL_CATEGORIES,
            )
          }
          aria-label="Lọc theo nhóm"
          className={SELECT_CLASSES}
        >
          <option value={ALL_CATEGORIES}>Tất cả nhóm</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
