import { Sparkles } from "lucide-react";
import { Toggle } from "../ui/Toggle.tsx";
import { Body, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

interface AiAutoClassifyCardProps {
  enabled: boolean;
  onToggle: (checked: boolean) => void;
}

export function AiAutoClassifyCard({
  enabled,
  onToggle,
}: AiAutoClassifyCardProps) {
  return (
    <section
      aria-labelledby="phan-loai-title"
      className={cn(SETTINGS_CARD_CLASSES, "gap-gutter-md lg:col-span-6")}
    >
      <div className="gap-gutter-sm flex items-start">
        <span
          className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
          aria-hidden="true"
        >
          <Sparkles className="size-5" />
        </span>
        <div className="gap-gutter-xs flex flex-col">
          <Title as="h2" id="phan-loai-title">
            Phân loại tự động
          </Title>
          <Body>
            Khi để trống nhóm lúc thêm khoản chi, hệ thống sẽ tự động gợi ý nhóm
            phù hợp theo mô tả.
          </Body>
        </div>
      </div>
      <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-md flex items-center justify-between rounded-xl">
        <span className="text-label-lg text-on-surface font-medium">
          Dùng AI gợi ý nhóm cho khoản chi
        </span>
        <Toggle
          checked={enabled}
          onChange={onToggle}
          label="Dùng AI gợi ý nhóm cho khoản chi"
        />
      </div>
    </section>
  );
}
