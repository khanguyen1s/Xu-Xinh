import { useRef, useState, type ChangeEvent } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import {
  clearKey,
  hasKey,
  isKeyRemembered,
  saveKey,
} from "../services/apiKey.ts";
import {
  buildBackup,
  clearAllData,
  importBackupText,
} from "../services/backupService.ts";
import { LogoMark } from "../components/ui/Logo.tsx";
import { Button } from "../components/ui/Button.tsx";
import { InputField } from "../components/ui/InputField.tsx";
import { SettingsCard } from "../components/ui/SettingsCard.tsx";
import { Body, Display, Title } from "../components/ui/Typography.tsx";

// Trang Cài đặt theo Stitch (project 6161199684367079146): bố cục thẻ bento
// từ các màn hình "Cài đặt — Mặc định" và "Xác nhận xoá toàn bộ dữ liệu"
// (Máy tính). Vòng này chỉ có Gemini — Groq đã bị loại bỏ theo quyết định dự
// án; xoá toàn bộ dữ liệu dùng thẻ xác nhận inline role="alertdialog" thay
// cho window.confirm. Kết quả thao tác hiện bằng banner trên ĐẦU trang
// (không đặt banner trong từng phần).

export default function SettingsPage() {
  const [geminiInput, setGeminiInput] = useState("");
  const [remember, setRemember] = useState(() => isKeyRemembered());
  const [hasGemini, setHasGemini] = useState(() => hasKey());
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleSaveGemini() {
    if (!geminiInput.trim()) {
      setError("Chưa nhập Gemini API key.");
      setMessage(null);
      return;
    }
    saveKey(geminiInput, remember);
    setGeminiInput("");
    setHasGemini(hasKey());
    setError(null);
    setMessage("Đã lưu Gemini API key.");
  }

  function handleClearGemini() {
    clearKey();
    setHasGemini(hasKey());
    setError(null);
    setMessage("Đã xóa Gemini API key.");
  }

  async function handleExport() {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const backup = await buildBackup();
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `xuxinh-sao-luu-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage("Đã xuất file sao lưu (không chứa API key).");
    } catch {
      setError("Xuất file sao lưu thất bại.");
    } finally {
      setBusy(false);
    }
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // cho phép chọn lại cùng một file
    if (!file) return;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const counts = await importBackupText(await file.text());
      setMessage(
        `Đã nhập sao lưu: ${counts.expenses} khoản chi, ${counts.budgets} ngân sách, ${counts.corrections} mục sửa nhóm, ${counts.lessonProgress} tiến độ học${counts.profile ? ", có khẩu vị" : ""}.`,
      );
    } catch (err) {
      setError(
        err instanceof Error && err.name === "ZodError"
          ? "File sao lưu không đúng định dạng, dữ liệu hiện tại không bị thay đổi."
          : err instanceof Error
            ? err.message
            : "Nhập file sao lưu thất bại.",
      );
    } finally {
      setBusy(false);
    }
  }

  // Xác nhận xoá inline (role="alertdialog") theo màn hình Stitch "Xác nhận
  // xoá toàn bộ dữ liệu" — thay cho window.confirm.
  async function handleClearAllData() {
    setConfirmingDelete(false);
    setBusy(true);
    setError(null);
    try {
      await clearAllData();
      setMessage("Đã xóa toàn bộ dữ liệu trên trình duyệt.");
    } catch {
      setError("Xóa dữ liệu thất bại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="px-gutter-md py-gutter-lg sm:py-section mx-auto min-h-screen w-full max-w-xl">
      <header className="gap-gutter-xs flex flex-col">
        <Display className="gap-gutter-sm flex items-center">
          <LogoMark className="size-9" />
          Cài đặt
        </Display>
        <Body>Tuỳ chỉnh Xu Xinh theo cách của bạn</Body>
      </header>

      {/* Banner trên đầu trang — không đặt banner trong từng phần */}
      {message && (
        <p
          role="status"
          className="bg-success-container text-on-success-container mt-gutter-md px-gutter-md py-gutter-sm text-body-md rounded-lg"
        >
          {message}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="bg-error-container text-on-error-container mt-gutter-md px-gutter-md py-gutter-sm text-body-md rounded-lg"
        >
          {error}
        </p>
      )}

      <div className="mt-gutter-lg gap-gutter-lg flex flex-col">
        {/* Thẻ 1 — API key cho AI phân loại (chỉ Gemini) */}
        <SettingsCard
          title="API key cho AI phân loại"
          description="Key chỉ lưu trong trình duyệt này: mặc định ở bộ nhớ phiên (tắt tab là mất), chỉ lưu lâu dài khi chọn ghi nhớ. Không có key thì app vẫn phân loại bằng quy tắc từ khóa. Không dùng máy dùng chung cho key quan trọng."
          label="Ghi nhớ trên thiết bị này"
          checked={remember}
          onChange={setRemember}
        >
          <Body>
            {hasGemini
              ? `Đã lưu${isKeyRemembered() ? " (ghi nhớ trên thiết bị)" : ""}. Nhập key mới để thay thế.`
              : "Chưa lưu key nào."}
          </Body>
          <InputField
            label="Gemini API key"
            type="password"
            autoComplete="off"
            value={geminiInput}
            onChange={(event) => setGeminiInput(event.target.value)}
            placeholder="Dán Gemini API key"
            hint={null}
          />
          <div className="gap-gutter-sm flex flex-wrap items-center">
            <Button
              variant="primary"
              showArrow={false}
              onClick={handleSaveGemini}
            >
              Lưu key
            </Button>
            <Button
              variant="secondary"
              onClick={handleClearGemini}
              disabled={!hasGemini}
            >
              Xoá key
            </Button>
          </div>
        </SettingsCard>

        {/* Thẻ 2 — Sao lưu dữ liệu */}
        <section
          aria-labelledby="sao-luu-title"
          className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
        >
          <div className="gap-gutter-xs flex flex-col">
            <Title as="h3" id="sao-luu-title">
              Sao lưu dữ liệu
            </Title>
            <Body>
              File sao lưu chỉ gồm khoản chi, ngân sách, mục sửa nhóm và khẩu vị
              — không chứa API key. File nhập vào sẽ được kiểm tra định dạng
              trước khi ghi đè dữ liệu hiện tại.
            </Body>
          </div>
          <div className="gap-gutter-sm flex flex-wrap items-center">
            <Button
              variant="secondary"
              iconLeft={Download}
              onClick={handleExport}
              disabled={busy}
            >
              Xuất file sao lưu
            </Button>
            <Button
              variant="secondary"
              iconLeft={Upload}
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
            >
              Nhập file sao lưu
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              disabled={busy}
              className="hidden"
            />
          </div>
        </section>

        {/* Thẻ 3 — Vùng nguy hiểm: xoá toàn bộ dữ liệu */}
        <section
          aria-labelledby="xoa-toan-bo-title"
          className="bg-error-container border-outline-variant gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
        >
          <div className="gap-gutter-xs flex flex-col">
            <Title as="h3" id="xoa-toan-bo-title" tone="on-error-container">
              Xóa toàn bộ dữ liệu
            </Title>
            <Body tone="on-error-container">
              Xóa hết dữ liệu đã lưu trên trình duyệt này. API key không bị xóa
              theo.
            </Body>
          </div>
          <div>
            <Button
              variant="destructive"
              iconLeft={Trash2}
              onClick={() => setConfirmingDelete(true)}
              disabled={busy}
            >
              Xóa toàn bộ dữ liệu
            </Button>
          </div>

          {confirmingDelete && (
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="xoa-xac-nhan-title"
              aria-describedby="xoa-xac-nhan-desc"
              className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-xl"
            >
              <div className="gap-gutter-md flex items-start">
                <span
                  className="bg-error-container text-error inline-flex size-11 shrink-0 items-center justify-center rounded-full"
                  aria-hidden="true"
                >
                  <Trash2 className="size-[22px]" aria-hidden="true" />
                </span>
                <div className="gap-gutter-xs flex flex-col">
                  <Title id="xoa-xac-nhan-title">Xoá toàn bộ dữ liệu?</Title>
                  <Body id="xoa-xac-nhan-desc">
                    Toàn bộ khoản chi và ngân sách sẽ bị xoá và không thể hoàn
                    tác.
                  </Body>
                </div>
              </div>
              <div className="gap-gutter-sm flex items-center justify-end">
                <Button
                  variant="secondary"
                  onClick={() => setConfirmingDelete(false)}
                  autoFocus
                >
                  Huỷ
                </Button>
                <Button
                  variant="destructive"
                  iconLeft={Trash2}
                  onClick={handleClearAllData}
                >
                  Xóa toàn bộ dữ liệu
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
