import { BellRing, ChartPie, Wallet } from "lucide-react";
import { Body, Button, MascotXu, Title } from "../ui/index.ts";

const EMPTY_FEATURES = [
  {
    icon: Wallet,
    title: "Đặt tổng ngân sách",
    description: "Ấn định hạn mức chi tiêu cho cả tháng.",
  },
  {
    icon: ChartPie,
    title: "Chia theo nhóm",
    description: "Chia hạn mức cho 11 nhóm chi tiêu hoặc theo mẫu có sẵn.",
  },
  {
    icon: BellRing,
    title: "Nhận cảnh báo",
    description: "Cảnh báo khi chi tiêu vượt ngân sách tháng.",
  },
] as const;

interface BudgetEmptyStateProps {
  onStart: () => void;
  disabled?: boolean;
}

export function BudgetEmptyState({ onStart, disabled }: BudgetEmptyStateProps) {
  return (
    <div className="gap-gutter-lg flex flex-col">
      <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col items-center rounded-2xl border text-center">
        <MascotXu variant="ngu" className="size-28" />
        <div className="gap-gutter-xs flex flex-col items-center">
          <Title as="h2" size="lg">
            Chưa thiết lập ngân sách
          </Title>
          <Body className="text-center">
            Đặt hạn mức tổng cho tháng này và chia theo từng nhóm chi tiêu để Xu
            Xinh theo dõi giúp bạn.
          </Body>
        </div>
        <Button variant="primary" onClick={onStart} disabled={disabled}>
          Đặt ngân sách
        </Button>
      </div>
      <div className="gap-gutter-md grid grid-cols-1 sm:grid-cols-3">
        {EMPTY_FEATURES.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="border-outline-variant bg-surface-container-lowest p-gutter-md gap-gutter-sm shadow-elevation-2 flex items-start rounded-2xl border"
          >
            <span
              className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <Icon className="size-5 shrink-0" />
            </span>
            <div className="gap-gutter-xs flex flex-col">
              <span className="text-title-md text-on-surface font-medium">
                {title}
              </span>
              <span className="text-body-md text-on-surface-variant font-normal">
                {description}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
