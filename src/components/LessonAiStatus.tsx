import { LoaderCircle } from "lucide-react";

interface Props {
  pending: boolean;
  failed: boolean;
  retry: () => void;
}

export function LessonAiStatus({ pending, failed, retry }: Props) {
  if (!pending && !failed) return null;
  return (
    <div
      role="status"
      className="text-on-surface-variant text-label-md flex flex-wrap items-center gap-2"
    >
      {pending ? (
        <>
          <LoaderCircle
            aria-hidden="true"
            className="size-4 motion-safe:animate-spin"
          />
          Gemini đang chọn bài phù hợp với bạn…
        </>
      ) : (
        <>
          <span>
            Chưa có phản hồi phù hợp từ Gemini. Xu Xinh đang gợi ý trên thiết
            bị.
          </span>
          <button
            type="button"
            onClick={retry}
            className="text-primary cursor-pointer font-medium underline underline-offset-4"
          >
            Thử lại
          </button>
        </>
      )}
    </div>
  );
}
