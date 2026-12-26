import { Trash2 } from "lucide-react";
import { Button } from "../ui/Button.tsx";
import { Body, Title } from "../ui/Typography.tsx";

interface ClearAllDataModalProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearAllDataModal({
  onCancel,
  onConfirm,
}: ClearAllDataModalProps) {
  return (
    <div
      className="animate-fade-in sm:p-gutter-md fixed inset-0 z-50 flex items-end justify-center bg-black/30 sm:items-center"
      onClick={onCancel}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="xoa-xac-nhan-title"
        aria-describedby="xoa-xac-nhan-desc"
        onClick={(event) => event.stopPropagation()}
        className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md animate-sheet-up sm:animate-modal-in shadow-elevation-3 flex w-full flex-col rounded-t-2xl border sm:max-w-md sm:rounded-2xl"
      >
        <div className="gap-gutter-md flex items-start">
          <span
            className="bg-error-container text-error inline-flex size-11 shrink-0 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <Trash2 className="size-5.5" aria-hidden="true" />
          </span>
          <div className="gap-gutter-xs flex flex-col">
            <Title as="h2" id="xoa-xac-nhan-title">
              Xoá toàn bộ dữ liệu?
            </Title>
            <Body id="xoa-xac-nhan-desc">
              Toàn bộ khoản chi và ngân sách sẽ bị xoá và không thể hoàn tác. Xu
              Xinh cũng sẽ xoá các chỉnh sửa phân loại, hồ sơ khẩu vị, tiến độ
              học và API key đã lưu trong ứng dụng.
            </Body>
          </div>
        </div>
        <div className="gap-gutter-sm flex items-center justify-end">
          <Button variant="secondary" onClick={onCancel} autoFocus>
            Huỷ
          </Button>
          <Button variant="destructive" iconLeft={Trash2} onClick={onConfirm}>
            Xoá
          </Button>
        </div>
      </div>
    </div>
  );
}
