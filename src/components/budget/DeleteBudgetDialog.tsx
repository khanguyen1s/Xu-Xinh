import { Trash2 } from "lucide-react";
import { Body, Button, Title } from "../ui/index.ts";
import { PANEL_CLASSES } from "./budgetHelpers.ts";

interface DeleteBudgetDialogProps {
  monthLabel: string;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteBudgetDialog({
  monthLabel,
  deleting,
  onCancel,
  onConfirm,
}: DeleteBudgetDialogProps) {
  return (
    <section
      role="alertdialog"
      aria-labelledby="delete-budget-title"
      aria-describedby="delete-budget-description"
      className={PANEL_CLASSES}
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
      <footer className="gap-gutter-sm flex items-center justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={deleting}>
          Huỷ
        </Button>
        <Button variant="destructive" onClick={onConfirm} disabled={deleting}>
          {deleting ? "Đang xoá..." : "Xoá"}
        </Button>
      </footer>
    </section>
  );
}
