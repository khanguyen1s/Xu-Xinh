import { useId } from "react";
import { ShieldAlert } from "lucide-react";
import { Toggle } from "./ui/Toggle.tsx";
import { InputField } from "./ui/InputField.tsx";

export function GeminiDataNotice() {
  return (
    <>
      Khi bật Gemini, Google nhận mô tả khoản chi để phân loại. Để gợi ý bài
      học, Google nhận các lựa chọn trong khảo sát (nếu có), khẩu vị và số liệu
      tổng hợp về chi tiêu, ngân sách tháng này.
    </>
  );
}

interface GeminiKeyFieldProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string | null;
  remember: boolean;
  onRememberChange: (remember: boolean) => void;
}

export function GeminiKeyField({
  value,
  onChange,
  disabled,
  error = null,
  remember,
  onRememberChange,
}: GeminiKeyFieldProps) {
  const noteId = useId();
  const warningId = useId();
  const canMaskKey =
    typeof CSS !== "undefined" && CSS.supports("-webkit-text-security", "disc");
  return (
    <div className="flex flex-col gap-3">
      <InputField
        aria-describedby={error || value.trim() ? undefined : warningId}
        label="Gemini API key"
        disabled={disabled}
        type={canMaskKey ? "text" : "password"}
        className={canMaskKey ? "[-webkit-text-security:disc]" : undefined}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onCopy={(event) => event.preventDefault()}
        onCut={(event) => event.preventDefault()}
        onDragStart={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key === "Escape") onChange("");
        }}
        placeholder="Nhập hoặc dán Gemini API key"
        hint={value.trim() ? "Nhấn Bật Gemini để dùng khóa vừa nhập." : null}
        error={error}
      />
      <div className="flex flex-col gap-1">
        <label className="text-body-md flex cursor-pointer items-center justify-between gap-3 font-medium">
          Ghi nhớ trên thiết bị này
          <Toggle
            label="Ghi nhớ trên thiết bị này"
            aria-describedby={`${noteId} ${warningId}`}
            disabled={disabled}
            checked={remember}
            onChange={onRememberChange}
          />
        </label>
        <p
          id={noteId}
          aria-live="polite"
          className="text-label-md text-on-surface-variant"
        >
          {remember
            ? "Khóa vẫn được lưu sau khi bạn đóng trình duyệt."
            : "Khóa chỉ được giữ tạm trong thẻ này. Đóng thẻ sẽ xóa khóa."}
        </p>
      </div>
      <div
        id={warningId}
        className="bg-warning-container text-on-warning-container text-label-md flex items-start gap-2 rounded-lg p-3"
      >
        <ShieldAlert className="size-5 shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p>
            <strong>Khóa API không được mã hóa.</strong> Bạn chịu trách nhiệm
            bảo mật khóa và thiết bị của mình. Hãy bật khóa màn hình và chỉ ghi
            nhớ khóa trên thiết bị cá nhân.
          </p>
          <p>
            Xu Xinh không chịu trách nhiệm về thiệt hại do bạn chia sẻ khóa API
            hoặc để người khác truy cập thiết bị của mình.
          </p>
        </div>
      </div>
    </div>
  );
}
