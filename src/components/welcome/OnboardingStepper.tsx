import { ChevronRight } from "lucide-react";

export function OnboardingStepper() {
  return (
    <nav aria-label="Tiến trình bắt đầu">
      <ol className="gap-gutter-xs sm:gap-gutter-sm flex flex-wrap items-center justify-center">
        <li className="gap-gutter-xs flex items-center">
          <span
            aria-current="step"
            className="bg-primary-soft text-on-primary-soft text-label-md sm:text-label-lg px-gutter-md py-gutter-sm inline-flex items-center rounded-full font-medium"
          >
            Bước 1/2: Kết nối AI
          </span>
          <ChevronRight
            className="text-on-surface-variant size-4 shrink-0"
            aria-hidden="true"
          />
        </li>
        <li>
          <span className="bg-surface-container-low text-on-surface-variant text-label-md sm:text-label-lg px-gutter-md py-gutter-sm inline-flex items-center rounded-full font-medium">
            Bước 2/2: Khảo sát khẩu vị
          </span>
        </li>
      </ol>
    </nav>
  );
}
