import { useNavigate } from "react-router";
import {
  ArrowRight,
  CircleAlert,
  CircleCheck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Body, Button, Title, cn } from "../ui/index.ts";
import { formatVnd } from "../../utils/format.ts";
import type { Budget } from "../../utils/db.ts";
import { CARD_BASE, type ActiveBudgetStatus } from "./overviewHelpers.ts";

const STATUS_CHIP_BASE =
  "gap-gutter-xs px-3 py-1.5 text-label-md inline-flex items-center rounded-full";

const STATUS_CHIP_IDLE =
  "border-outline-variant bg-surface-container-low text-on-surface-variant border font-medium";

interface BudgetStatusReference {
  status: ActiveBudgetStatus;
  label: string;
  icon: LucideIcon;
  activeClassName: string;
}

const BUDGET_STATUS_REFERENCE: readonly BudgetStatusReference[] = [
  {
    status: "safe",
    label: "An toàn",
    icon: CircleCheck,
    activeClassName:
      "bg-success-container text-on-success-container ring-success font-semibold ring-2",
  },
  {
    status: "warning",
    label: "Sắp vượt",
    icon: TriangleAlert,
    activeClassName:
      "bg-warning-container text-on-warning-container ring-warning font-semibold ring-2",
  },
  {
    status: "exceeded",
    label: "Đã vượt",
    icon: CircleAlert,
    activeClassName:
      "bg-error-container text-on-error-container ring-error font-semibold ring-2",
  },
];

interface BudgetStatusCardProps {
  activeBudgetStatus: ActiveBudgetStatus | null;
  hasBudgetProgress: boolean;
  displayPercent: number | null;
  used: number;
  budget: Budget | null;
}

export function BudgetStatusCard({
  activeBudgetStatus,
  hasBudgetProgress,
  displayPercent,
  used,
  budget,
}: BudgetStatusCardProps) {
  const navigate = useNavigate();

  return (
    <article
      aria-labelledby="overview-budget-title"
      className={cn(CARD_BASE, "gap-gutter-sm flex-1")}
    >
      <Title as="h2" size="md" id="overview-budget-title">
        Trạng thái ngân sách
      </Title>
      <div className="gap-gutter-xs flex flex-wrap items-center">
        {BUDGET_STATUS_REFERENCE.map((reference) => {
          const Icon = reference.icon;
          const isActive = activeBudgetStatus === reference.status;
          return (
            <span
              key={reference.status}
              aria-current={isActive ? "true" : undefined}
              className={cn(
                STATUS_CHIP_BASE,
                isActive ? reference.activeClassName : STATUS_CHIP_IDLE,
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{reference.label}</span>
              {isActive && displayPercent !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {displayPercent}% ngân sách
                  </span>
                </>
              )}
            </span>
          );
        })}
      </div>
      {hasBudgetProgress && budget ? (
        <Body>
          Đã dùng {formatVnd(used)} trên ngân sách {formatVnd(budget.total)}
        </Body>
      ) : (
        <>
          <Body>Đặt ngân sách để nhận cảnh báo</Body>
          <div>
            <Button
              variant="soft"
              iconRight={ArrowRight}
              onClick={() => navigate("/budget")}
            >
              Đặt ngân sách
            </Button>
          </div>
        </>
      )}
    </article>
  );
}
