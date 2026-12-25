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
      className="bg-surface-container-low flex flex-col gap-4 rounded-2xl p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong>{methodNames[method]}</strong>
        <span className="tabular-nums">
          {total ? formatVnd(total) : "Nhập tổng ngân sách để xem số tiền"}
        </span>
      </div>
      <div className="flex h-3 overflow-hidden rounded-full" aria-hidden="true">
        {buckets.map((b, i) => (
          <span
            key={b.label}
            style={{ width: b.percent + "%", backgroundColor: PLAN_COLORS[i] }}
          />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {buckets.map((b, i) => (
          <div key={b.label} className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-sm">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: PLAN_COLORS[i] }}
              />
              {b.label} · {b.percent}%
            </div>
            <strong className="pl-4 tabular-nums">
              {total ? formatVnd(b.amount) : "—"}
            </strong>
          </div>
        ))}
      </div>
      <p className="text-on-surface-variant text-sm">
        {method === "jars"
          ? "Tiết kiệm dài hạn và đầu tư được theo dõi chung trong Tiết kiệm & Đầu tư. Khoản cho đi thuộc nhóm Khác."
          : "Mặc định dành 20% cho Tiết kiệm & Đầu tư. Bạn có thể chuyển một phần sang Thanh toán nợ / Trả sau khi tự chia."}
      </p>
    </section>
  );
}
