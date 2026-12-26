import type { ChangeEvent, RefObject } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { Button } from "../ui/Button.tsx";
import { Body, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

interface DataBackupCardProps {
  busy: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onExport: () => void;
  onImport: (event: ChangeEvent<HTMLInputElement>) => void;
  onRequestDeleteAll: () => void;
}

export function DataBackupCard({
  busy,
  fileInputRef,
  onExport,
  onImport,
  onRequestDeleteAll,
}: DataBackupCardProps) {
  return (
    <section
      aria-labelledby="du-lieu-title"
      className={cn(SETTINGS_CARD_CLASSES, "gap-gutter-md lg:col-span-6")}
    >
      <div className="gap-gutter-xs flex flex-col">
        <Title as="h2" id="du-lieu-title">
          Dữ liệu
        </Title>
        <Body>
          Sao lưu dữ liệu Xu Xinh ra file, khôi phục từ file sao lưu hoặc xoá
          toàn bộ dữ liệu trên trình duyệt này.
        </Body>
      </div>
      <div className="gap-gutter-sm flex flex-wrap items-center">
        <Button
          variant="secondary"
          iconLeft={Download}
          onClick={onExport}
          disabled={busy}
        >
          Xuất dữ liệu
        </Button>
        <Button
          variant="secondary"
          iconLeft={Upload}
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
        >
          Nhập dữ liệu
        </Button>
        <Button
          variant="destructive"
          iconLeft={Trash2}
          onClick={onRequestDeleteAll}
          disabled={busy}
        >
          Xoá toàn bộ dữ liệu
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={onImport}
          disabled={busy}
          className="hidden"
        />
      </div>
      <p className="text-label-md text-on-surface-variant font-normal">
        File sao lưu không chứa khoá API.
      </p>
    </section>
  );
}
