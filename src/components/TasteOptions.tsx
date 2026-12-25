import { useId } from "react";
import { Check, ChevronRight } from "lucide-react";
import { TASTE_PROFILES } from "../services/tasteService.ts";
import type { SpendingType } from "../utils/db.ts";
import { cn } from "./ui/cn.ts";
import { TASTE_ICONS } from "./ui/tasteIcons.ts";

interface TasteOptionsProps {
  current?: SpendingType;
  disabled: boolean;
  onChoose: (type: SpendingType) => void;
}

export function TasteOptions({
  current,
  disabled,
  onChoose,
}: TasteOptionsProps) {
  const id = useId();
  return (
    <div
      className="flex flex-col gap-3"
      role="group"
      aria-label="Khẩu vị chi tiêu"
    >
      {(Object.keys(TASTE_PROFILES) as SpendingType[]).map((type) => {
        const profile = TASTE_PROFILES[type];
        const Icon = TASTE_ICONS[type];
        const selected = current === type;
        return (
          <button
            key={type}
            type="button"
            disabled={disabled}
            aria-label={profile.label}
            aria-pressed={current ? selected : undefined}
            aria-describedby={id + type}
            onClick={() => onChoose(type)}
            className={cn(
              "text-on-surface focus-visible:ring-primary flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:p-4",
              selected
                ? "bg-primary-soft border-primary"
                : "border-outline-variant bg-surface-container-lowest hover:border-primary hover:bg-primary-soft/50",
            )}
          >
            <span className="bg-primary-soft text-on-primary-soft grid size-10 shrink-0 place-items-center rounded-full">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-title-md font-medium">{profile.label}</span>
              <span
                id={id + type}
                className="text-on-surface-variant text-body-md"
              >
                {!current && (
                  <span className="mb-1 block">{profile.description}</span>
                )}
                <span className="text-label-md inline-flex flex-wrap gap-x-3 gap-y-0.5 font-medium">
                  <span>Gợi ý tiết kiệm {profile.savingRatePercent}%</span>
                  <span>Cảnh báo ở mức {profile.warningThresholdPercent}%</span>
                </span>
              </span>
            </span>
            {selected ? (
              <Check
                className="text-primary size-5 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <ChevronRight
                className="text-on-surface-variant size-5 shrink-0"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
