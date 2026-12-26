import {
  allocateBudget,
  methodNames,
  type Method,
} from "../../services/budgetPlans.ts";
import { formatVnd } from "../../utils/format.ts";

const PLAN_COLORS = [
  "#f45370",
  "#ff8b49",
  "#159477",
  "#6882ce",
  "#9564bd",
  "#bf7735",
];

interface PlanPreviewProps {
  method: Method;
  total: number;
}

export function PlanPreview({ method, total }: PlanPreviewProps) {
  const { buckets } = allocateBudget(method, total);

  return (
    <section
      aria-label="Phân bổ theo mẫu"
      className="border-outline-variant bg-surface-container-low p-gutter-md gap-gutter-sm shadow-elevation-1 flex flex-col rounded-2xl border"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-title-md text-on-surface font-medium">
          {methodNames[method]}
        </strong>
        <span className="text-label-lg text-on-surface font-medium tabular-nums">
          {total ? formatVnd(total) : "Nhập tổng ngân sách để xem số tiền"}
        </span>
      </div>
      <div
        className="bg-surface-container flex h-2.5 overflow-hidden rounded-full"
        aria-hidden="true"
      >
        {buckets.map((b, i) => (
          <span
            key={b.label}
            style={{ width: b.percent + "%", backgroundColor: PLAN_COLORS[i] }}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {buckets.map((b, i) => (
          <div key={b.label} className="gap-gutter-xs flex flex-col">
            <div className="text-body-md text-on-surface-variant flex items-center gap-2 font-normal">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: PLAN_COLORS[i] }}
                aria-hidden="true"
              />
              {b.label} · {b.percent}%
            </div>
            <strong className="text-title-md text-on-surface pl-4 font-medium tabular-nums">
              {total ? formatVnd(b.amount) : "—"}
            </strong>
          </div>
        ))}
      </div>
      <p className="text-body-md text-on-surface-variant font-normal">
        {method === "jars"
          ? "Tiết kiệm dài hạn và đầu tư được theo dõi chung trong Tiết kiệm & Đầu tư. Khoản cho đi thuộc nhóm Khác."
          : "Mặc định dành 20% cho Tiết kiệm & Đầu tư. Bạn có thể chuyển một phần sang Thanh toán nợ / Trả sau khi tự chia."}
      </p>
    </section>
  );
}
