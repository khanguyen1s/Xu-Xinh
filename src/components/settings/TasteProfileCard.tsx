import { PartyPopper, PiggyBank, Scale, type LucideIcon } from "lucide-react";
import { TASTE_PROFILES } from "../../services/tasteService.ts";
import type { SpendingType } from "../../utils/db.ts";
import { Button } from "../ui/Button.tsx";
import { Body, Label } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

const TASTE_ICONS: Record<SpendingType, LucideIcon> = {
  saving: PiggyBank,
  balanced: Scale,
  relaxed: PartyPopper,
};

interface TasteProfileCardProps {
  tasteType: SpendingType;
  onRedoSurvey: () => void;
}

export function TasteProfileCard({
  tasteType,
  onRedoSurvey,
}: TasteProfileCardProps) {
  const taste = TASTE_PROFILES[tasteType];
  const TasteIcon = TASTE_ICONS[tasteType];

  return (
    <section
      aria-labelledby="khau-vi-title"
      className={cn(SETTINGS_CARD_CLASSES, "lg:col-span-6")}
    >
      <div className="gap-gutter-md flex flex-wrap items-center">
        <span
          className="bg-primary-soft text-on-primary-soft inline-flex size-11 shrink-0 items-center justify-center rounded-full"
          aria-hidden="true"
        >
          <TasteIcon className="size-5.5" />
        </span>
        <div className="gap-gutter-xs flex min-w-0 flex-1 flex-col">
          <Label as="h2" id="khau-vi-title" size="lg" tone="default">
            Khẩu vị chi tiêu
          </Label>
          <p className="text-title-lg text-on-surface font-medium">
            {taste.label}
          </p>
          <Body>
            Tiết kiệm {taste.savingRatePercent}% • Cảnh báo{" "}
            {taste.warningThresholdPercent}%
          </Body>
        </div>
        <Button variant="tertiary" onClick={onRedoSurvey} className="shrink-0">
          Làm lại khảo sát
        </Button>
      </div>
    </section>
  );
}
