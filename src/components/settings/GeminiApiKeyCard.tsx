import { ExternalLink, Eye, EyeOff, KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "../ui/Button.tsx";
import { InputField } from "../ui/InputField.tsx";
import { Body, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";
import { SETTINGS_CARD_CLASSES } from "./settingsHelpers.ts";

interface GeminiApiKeyCardProps {
  geminiInput: string;
  showKey: boolean;
  rememberKey: boolean;
  keyRemembered: boolean;
  hasGemini: boolean;
  keyError: string | null;
  busy: boolean;
  onInputChange: (value: string) => void;
  onToggleShowKey: () => void;
  onRememberKeyChange: (checked: boolean) => void;
  onSave: () => void;
  onClear: () => void;
}

export function GeminiApiKeyCard({
  geminiInput,
  showKey,
  rememberKey,
  keyRemembered,
  hasGemini,
  keyError,
  busy,
  onInputChange,
  onToggleShowKey,
  onRememberKeyChange,
  onSave,
  onClear,
}: GeminiApiKeyCardProps) {
  return (
    <section
      aria-labelledby="gemini-title"
      className={cn(SETTINGS_CARD_CLASSES, "gap-gutter-md lg:col-span-6")}
    >
      <div className="gap-gutter-sm flex items-start">
        <span
          className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
          aria-hidden="true"
        >
          <KeyRound className="size-5" />
        </span>
        <div className="gap-gutter-xs flex flex-col">
          <Title as="h2" id="gemini-title">
            Khoá API Gemini
          </Title>
          <Body>
            Khoá giúp Xu Xinh tự phân loại khoản chi. Không có khoá, web vẫn
            chạy bằng quy tắc từ khoá.
          </Body>
        </div>
      </div>

      <p
        aria-live="polite"
        className="text-label-md text-on-surface-variant gap-x-gutter-xs flex flex-wrap items-center font-medium"
      >
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            hasGemini ? "bg-success" : "bg-outline",
          )}
          aria-hidden="true"
        />
        {hasGemini ? (
          <>
            Gemini đang bật{" "}
            <span className="font-normal">
              {`(${keyRemembered ? "đã ghi nhớ trên máy này" : "chỉ trong phiên mở trang này"})`}
            </span>
          </>
        ) : (
          "Gemini chưa bật"
        )}
      </p>

      <div className="gap-gutter-sm flex flex-col">
        <div className="relative">
          <InputField
            label="Khoá API Gemini"
            disabled={busy}
            type={showKey ? "text" : "password"}
            className="pr-12!"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={geminiInput}
            error={keyError}
            onChange={(event) => onInputChange(event.currentTarget.value)}
            placeholder="Nhập hoặc dán khoá API Gemini"
            hint={
              geminiInput.trim()
                ? "Đã nhận khoá. Nhấn Lưu để sử dụng."
                : "Nhập hoặc dán khoá bằng Ctrl+V."
            }
          />
          <button
            type="button"
            onClick={onToggleShowKey}
            aria-label={showKey ? "Ẩn khoá API" : "Hiện khoá API"}
            aria-pressed={showKey}
            disabled={busy}
            className="text-on-surface-variant hover:bg-surface-container focus-visible:ring-primary absolute top-6 right-1.5 inline-flex size-9 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {showKey ? (
              <EyeOff className="size-5" aria-hidden="true" />
            ) : (
              <Eye className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
          <label className="text-label-lg text-on-surface gap-gutter-sm inline-flex items-center font-medium">
            <input
              type="checkbox"
              checked={rememberKey}
              onChange={(event) =>
                onRememberKeyChange(event.currentTarget.checked)
              }
              disabled={busy}
              className="accent-primary size-4 rounded"
            />
            Ghi nhớ trên máy này
          </label>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noreferrer"
            className="text-label-md text-primary gap-gutter-xs inline-flex items-center font-medium hover:underline"
          >
            Cách lấy khoá
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="bg-surface-container-low p-gutter-md gap-gutter-sm flex items-start rounded-xl">
          <ShieldCheck
            className="text-on-primary-soft mt-0.5 size-4.5 shrink-0"
            aria-hidden="true"
          />
          <p className="text-label-md text-on-surface-variant font-normal">
            Khoá chỉ được lưu trên trình duyệt của bạn. Khi bật Gemini, chỉ mô
            tả khoản chi được gửi cho AI, không gửi thông tin cá nhân.
          </p>
        </div>
      </div>

      <div className="gap-gutter-sm flex flex-wrap items-center">
        <Button variant="primary" showArrow={false} onClick={onSave} disabled={busy}>
          Lưu
        </Button>
        <Button
          variant="secondary"
          onClick={onClear}
          disabled={busy || (!hasGemini && !geminiInput)}
        >
          Xoá khoá
        </Button>
      </div>
    </section>
  );
}
