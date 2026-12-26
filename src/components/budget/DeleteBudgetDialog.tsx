import { Trash2 } from "lucide-react";
import { Body, Button, Title } from "../ui/index.ts";
import { formatVnd } from "../../utils/format.ts";
import { BudgetModalShell } from "./BudgetFormPanel.tsx";

interface DeleteBudgetDialogProps {
  monthLabel: string;
  total: number;
  deleting: boolean;
  /** Lỗi xoá ngân sách (role="alert") hiển thị ngay trong hộp xác nhận. */
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteBudgetDialog({
  monthLabel,
  total,
  deleting,
  errorMessage = null,
  onCancel,
  onConfirm,
}: DeleteBudgetDialogProps) {
  return (
    <BudgetModalShell
      role="alertdialog"
      labelledBy="delete-budget-title"
      describedBy="delete-budget-description"
      busy={deleting}
      onDismiss={onCancel}
    >
      <header className="gap-gutter-sm flex items-center">
        <span
          className="bg-error-container text-on-error-container inline-flex size-10 shrink-0 items-center justify-center rounded-full"
          aria-hidden="true"
        >
          <Trash2 className="size-5 shrink-0" />
        </span>
        <Title as="h2" size="lg" id="delete-budget-title">
          Xoá ngân sách tháng {monthLabel}?
        </Title>
      </header>
      <Body id="delete-budget-description">
        Toàn bộ hạn mức ngân sách của tháng này sẽ bị xoá và không thể hoàn tác.
      </Body>
      <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex flex-wrap items-center justify-between rounded-xl">
        <div className="flex min-w-0 flex-col">
          <span className="text-title-md text-on-surface font-medium">
            Ngân sách tháng {monthLabel}
          </span>
          <span className="text-body-md text-on-surface-variant font-normal">
            Hạn mức tổng và hạn mức từng nhóm
          </span>
        </div>
        <span className="text-title-lg text-on-surface font-medium tabular-nums">
          {formatVnd(total)}
        </span>
      </div>
      {errorMessage && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container p-gutter-md text-body-md rounded-xl font-normal"
        >
          {errorMessage}
        </div>
      )}
      <footer className="gap-gutter-sm flex items-center justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={deleting}>
          Huỷ
        </Button>
        <Button variant="destructive" onClick={onConfirm} disabled={deleting}>
          {deleting ? "Đang xoá..." : "Xoá"}
        </Button>
      </footer>
    </BudgetModalShell>
  );
}
