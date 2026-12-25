import {
  PartyPopper,
  PiggyBank,
  RotateCcw,
  Scale,
  type LucideIcon,
} from "lucide-react";
import {
  TASTE_PROFILES,
  type TasteResult,
} from "../../services/tasteService.ts";
import type { SpendingType } from "../../utils/db.ts";
import { Button } from "../ui/Button.tsx";
import { Body, Display, Label, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";

const TASTE_ICONS: Record<SpendingType, LucideIcon> = {
  saving: PiggyBank,
  balanced: Scale,
  relaxed: PartyPopper,
};

interface TasteResultViewProps {
  result: TasteResult;
  onStartApp: () => void;
  onRedo: () => void;
}

export function TasteResultView({
  result,
  onStartApp,
  onRedo,
}: TasteResultViewProps) {
  return (
    <section className="border-outline-variant bg-surface-container-lowest mt-section gap-gutter-lg p-gutter-lg sm:p-gutter-xl animate-fade-in flex flex-col rounded-2xl border shadow-elevation-2">
      <div className="gap-gutter-xs flex flex-col items-center text-center">
        <Label size="md">Khẩu vị chi tiêu của bạn</Label>
        <Display as="h2">{result.label}</Display>
        <Body className="text-pretty">{result.description}</Body>
      </div>

      {result.score !== null ? (
        <div className="gap-gutter-xs flex flex-col">
          <div className="gap-gutter-sm flex items-center justify-between">
            <Label size="lg" tone="muted">
              Điểm khẩu vị
            </Label>
            <Label
              size="lg"
              tone="default"
              className="font-medium tabular-nums"
            >
              {result.score}/{result.maxScore}
            </Label>
          </div>
          <div className="bg-surface-container-low h-2.5 w-full overflow-hidden rounded-full">
            <div
              className="from-primary-start to-primary-end bg-primary h-full rounded-full bg-linear-to-r transition-all"
              style={{
                width: `${Math.round(((result.score - result.minScore) / (result.maxScore - result.minScore)) * 100)}%`,
              }}
            />
          </div>
          <div className="text-label-md text-on-surface-variant gap-gutter-xs flex justify-between font-medium">
            <span>Tiết kiệm ({result.minScore}–18)</span>
            <span>Cân bằng (19–29)</span>
            <span>Thoải mái (30–{result.maxScore})</span>
          </div>
        </div>
      ) : (
        <Body className="text-center">
          Bạn đã bỏ qua khảo sát nên app dùng khẩu vị mặc định.
        </Body>
      )}

      <dl className="gap-gutter-md grid sm:grid-cols-3">
        <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
          <dt className="text-label-md text-on-surface-variant font-medium">
            Gợi ý tiết kiệm
          </dt>
          <dd className="text-headline-lg text-on-surface font-light tabular-nums">
            {result.savingRatePercent}%
          </dd>
        </div>
        <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
          <dt className="text-label-md text-on-surface-variant font-medium">
            Cảnh báo khi đã dùng
          </dt>
          <dd className="text-headline-lg text-on-surface font-light tabular-nums">
            {result.warningThresholdPercent}% ngân sách
          </dd>
        </div>
        <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
          <dt className="text-label-md text-on-surface-variant font-medium">
            Bài học ưu tiên
          </dt>
          <dd className="text-title-lg text-on-surface font-medium">
            {result.priorityLesson}
          </dd>
        </div>
      </dl>

      <div className="gap-gutter-md flex flex-col">
        <Title as="h3" size="lg">
          3 mức khẩu vị trong Xu Xinh
        </Title>
        <div className="gap-gutter-md grid sm:grid-cols-3">
          {(
            Object.entries(TASTE_PROFILES) as [
              SpendingType,
              (typeof TASTE_PROFILES)[SpendingType],
            ][]
          ).map(([type, profile]) => {
            const Icon = TASTE_ICONS[type];
            const isCurrent = result.type === type;
            return (
              <div
                key={type}
                className={cn(
                  "gap-gutter-sm border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2",
                  isCurrent && "border-primary ring-primary ring-2",
                )}
              >
                <div className="gap-gutter-sm flex items-center justify-between">
                  <span className="gap-gutter-xs flex items-center">
                    <Icon
                      className="text-primary size-5"
                      aria-hidden="true"
                    />
                    <Title as="h4" size="md">
                      {profile.label}
                    </Title>
                  </span>
                  {isCurrent && (
                    <span className="bg-primary text-on-primary text-label-md px-gutter-sm py-gutter-xs rounded-full font-medium">
                      Của bạn
                    </span>
                  )}
                </div>
                <Body>
                  Tiết kiệm {profile.savingRatePercent}% • Cảnh báo{" "}
                  {profile.warningThresholdPercent}% • {profile.priorityLesson}
                </Body>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-section gap-gutter-sm flex flex-col items-center sm:flex-row sm:justify-center">
        <Button
          type="button"
          variant="primary"
          onClick={onStartApp}
          fullWidth
          className="sm:w-auto"
        >
          Bắt đầu dùng Xu Xinh
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={onRedo}
          iconLeft={RotateCcw}
          fullWidth
          className="sm:w-auto"
        >
          Làm lại khảo sát
        </Button>
      </div>
    </section>
  );
}
