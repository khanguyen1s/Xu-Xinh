import { Trash2 } from "lucide-react";
import { Body, Button, Title } from "../ui/index.ts";
import type { Expense } from "../../utils/db.ts";
import { formatDateLabel, formatVnd } from "../../utils/format.ts";

interface DeleteExpenseDialogProps {
  target: Expense;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteExpenseDialog({
  target,
  deleting,
  onCancel,
  onConfirm,
}: DeleteExpenseDialogProps) {
  return (
    <section
      role="alertdialog"
      aria-labelledby="delete-expense-title"
      aria-describedby="delete-expense-description"
      className="gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
    >
      <header className="gap-gutter-sm flex items-center">
        <span
          className="bg-error-container text-on-error-container inline-flex size-10 shrink-0 items-center justify-center rounded-full"
          aria-hidden="true"
        >
          <Trash2 className="size-5 shrink-0" />
        </span>
        <Title as="h2" size="lg" id="delete-expense-title">
          Xoá khoản chi này?
        </Title>
      </header>
      <Body id="delete-expense-description">
        Khoản chi sẽ bị xoá khỏi danh sách và không thể hoàn tác.
      </Body>
      <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex flex-wrap items-center justify-between rounded-xl">
        <div className="flex min-w-0 flex-col">
          <span className="text-title-md text-on-surface font-medium">
            {target.description}
          </span>
          <span className="text-body-md text-on-surface-variant font-normal">
            {target.category} • {formatDateLabel(target.date)}
          </span>
        </div>
        <span className="text-title-lg text-on-surface font-medium tabular-nums">
          {formatVnd(target.amount)}
        </span>
      </div>
      <footer className="gap-gutter-sm flex items-center justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={deleting}>
          Huỷ
        </Button>
        <Button variant="destructive" onClick={onConfirm} disabled={deleting}>
          {deleting ? "Đang xoá..." : "Xoá khoản chi"}
        </Button>
      </footer>
    </section>
  );
}
