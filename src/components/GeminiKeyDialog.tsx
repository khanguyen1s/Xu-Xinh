import { useEffect, useRef, useState, type FormEvent } from "react";
import { Sparkles, X } from "lucide-react";
import { geminiKeyError, saveKey } from "../services/apiKey.ts";
import { Button, IconButton } from "./ui/Button.tsx";
import { Body, Headline } from "./ui/Typography.tsx";
import { GeminiKeyField } from "./GeminiKeyField.tsx";

export function GeminiKeyDialog({ onContinue }: { onContinue: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function enableGemini(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = geminiKeyError(input);
    if (problem) {
      setError(problem);
      return;
    }
    if (!saveKey(input, remember)) {
      setError(
        "Không lưu được khóa. Kiểm tra quyền lưu trữ của trình duyệt hoặc chọn Bỏ qua.",
      );
      return;
    }
    setInput("");
    onContinue();
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="gemini-dialog-title"
      aria-describedby="gemini-dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        onContinue();
      }}
      className="bg-surface-container-lowest text-on-surface m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <span className="bg-primary-soft text-on-primary-soft grid size-11 place-items-center rounded-full">
            <Sparkles className="size-6" aria-hidden="true" />
          </span>
          <IconButton label="Đóng và tiếp tục" icon={X} onClick={onContinue} />
        </div>
        <div className="flex flex-col gap-2">
          <Headline size="md" id="gemini-dialog-title">
            Bật phân loại bằng Gemini?
          </Headline>
          <Body id="gemini-dialog-description">
            Khi bật Gemini, Xu Xinh gửi mô tả khoản chi cho Google để phân loại.
          </Body>
        </div>
        <form
          onSubmit={enableGemini}
          autoComplete="off"
          className="flex flex-col gap-4"
        >
          <GeminiKeyField
            value={input}
            remember={remember}
            onRememberChange={(next) => {
              setRemember(next);
              setError(null);
            }}
            error={error}
            onChange={(value) => {
              setInput(value);
              setError(null);
            }}
          />
          <Body>Bạn có thể bỏ qua và bật Gemini sau trong Cài đặt.</Body>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            <Button type="submit" showArrow={false} className="sm:flex-1">
              Bật Gemini
            </Button>
            <Button
              variant="secondary"
              className="sm:flex-1"
              onClick={onContinue}
            >
              Bỏ qua
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
