import { School } from "lucide-react";
import { Label, MascotXu } from "../ui/index.ts";

interface LessonProgressCardProps {
  completedCount: number;
  totalCount: number;
  completedPercent: number;
}

export function LessonProgressCard({
  completedCount,
  totalCount,
  completedPercent,
}: LessonProgressCardProps) {
  return (
    <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-sm shadow-elevation-2 flex flex-col rounded-2xl border">
      <div className="gap-gutter-sm flex items-center justify-between">
        <div className="gap-gutter-sm flex items-center">
          <span
            className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <School className="size-5 shrink-0" />
          </span>
          <div className="flex flex-col">
            <Label size="lg" tone="default">
              Tiến độ học tập
            </Label>
            <span className="text-body-md text-on-surface-variant font-normal">
              Đã học {completedCount}/{totalCount} bài
            </span>
          </div>
        </div>
        <div className="gap-gutter-sm flex items-center">
          <span className="text-title-lg text-on-surface font-medium tabular-nums">
            {completedPercent}%
          </span>
          {completedPercent === 100 && (
            <MascotXu variant="vui" className="size-12 sm:size-14" />
          )}
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Tiến độ học tập"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={completedPercent}
        className="bg-surface-container h-2 w-full overflow-hidden rounded-full"
      >
        <div
          className="from-primary-start to-primary-end h-full rounded-full bg-linear-to-r"
          style={{ width: `${completedPercent}%` }}
        />
      </div>
    </div>
  );
}
