import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useOutletContext } from "react-router";
import { TasteOptions } from "../components/TasteOptions.tsx";
import {
  GeminiDataNotice,
  GeminiKeyField,
} from "../components/GeminiKeyField.tsx";
import {
  TASTE_PROFILES,
  updateTastePreference,
} from "../services/tasteService.ts";
import type { SpendingType } from "../utils/db.ts";
import { Download, Trash2, Upload } from "lucide-react";
import {
  clearKey,
  getKey,
  getKeyStorage,
  hasLegacyKey,
  saveKey,
  geminiKeyError,
} from "../services/apiKey.ts";
import {
  buildBackup,
  clearAllData,
  importBackupText,
} from "../services/backupService.ts";
import { LogoMark } from "../components/ui/Logo.tsx";
import { Button } from "../components/ui/Button.tsx";
import { Body, Display, Title } from "../components/ui/Typography.tsx";

// Trang Cài đặt theo Stitch (project 6161199684367079146): bố cục thẻ bento
// từ các màn hình "Cài đặt — Mặc định" và "Xác nhận xoá toàn bộ dữ liệu"
// (Máy tính). Vòng này chỉ có Gemini — Groq đã bị loại bỏ theo quyết định dự
// án; xoá toàn bộ dữ liệu dùng thẻ xác nhận inline role="alertdialog" thay
// cho window.confirm. Kết quả thao tác hiện bằng banner trên ĐẦU trang
// (không đặt banner trong từng phần).

export default function SettingsPage() {
  const tasteType = useOutletContext<SpendingType>();
  const [geminiInput, setGeminiInput] = useState("");
  const editingKey = geminiInput.length > 0;
  const [legacy, setLegacy] = useState(() => hasLegacyKey());
  const [keyStorage, setKeyStorage] = useState(getKeyStorage);
  const hasGemini = keyStorage !== null;
  const [remember, setRemember] = useState(keyStorage === "localStorage");
  const [keyError, setKeyError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleTasteChange(type: SpendingType) {
    if (busy || type === tasteType) return;
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      await updateTastePreference(type);
      setMessage(`Đã đổi khẩu vị sang ${TASTE_PROFILES[type].label}.`);
    } catch {
      setError("Không lưu được khẩu vị. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  // Đồng bộ trạng thái khi người dùng bật hoặc xóa khóa ở thẻ khác.
  useEffect(() => {
    function syncStorage() {
      const current = getKeyStorage();
      setKeyStorage(current);
      if (!editingKey && current !== keyStorage)
        setRemember(current === "localStorage");
      setLegacy(hasLegacyKey());
    }
    window.addEventListener("storage", syncStorage);
    return () => window.removeEventListener("storage", syncStorage);
  }, [editingKey, keyStorage]);

  function refreshGemini() {
    const current = getKeyStorage();
    setKeyStorage(current);
    setRemember(current === "localStorage");
    setLegacy(hasLegacyKey());
    setKeyError(null);
  }

  function handleSaveGemini() {
    setMessage(null);
    setError(null);
    const problem = geminiKeyError(geminiInput);
    if (problem) {
      setKeyError(problem);
      return;
    }
    if (!saveKey(geminiInput, remember)) {
      setKeyError(
        "Không lưu được khóa. Hãy kiểm tra quyền lưu trữ của trình duyệt.",
      );
      return;
    }
    setGeminiInput("");
    refreshGemini();
    setMessage("Đã bật Gemini.");
  }

  function handleRememberChange(next: boolean) {
    setMessage(null);
    setError(null);
    setKeyError(null);
    // Chỉ chuyển khóa đang dùng. Khóa đang nhập cần bấm Bật Gemini để áp dụng.
    if (hasGemini && !editingKey) {
      const current = getKey();
      if (!current || !saveKey(current, next)) {
        refreshGemini();
        setKeyError(
          "Không đổi được cách lưu khóa. Hãy kiểm tra quyền lưu trữ của trình duyệt.",
        );
        return;
      }
      refreshGemini();
      return;
    }
    setRemember(next);
  }

  function handleClearGemini() {
    const cleared = clearKey();
    setGeminiInput("");
    refreshGemini();
    setMessage(cleared ? "Đã xóa khóa và tắt Gemini." : null);
    setError(
      cleared
        ? null
        : "Không thể xóa hết khóa. Hãy kiểm tra quyền lưu trữ của trình duyệt.",
    );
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
    setMessage(null);
    setBusy(true);
    setError(null);
    try {
      const { keysCleared } = await clearAllData();
      setGeminiInput("");
      refreshGemini();
      if (keysCleared) {
        setMessage(
          "Đã xóa dữ liệu Xu Xinh và API key trên trình duyệt này. Gemini đã tắt.",
        );
      } else {
        setError(
          "Đã xóa dữ liệu, nhưng trình duyệt chặn xóa khóa API. Hãy kiểm tra quyền lưu trữ và thử lại.",
        );
      }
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
        <section
          aria-labelledby="taste-title"
          className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Title as="h2" id="taste-title">
              Khẩu vị chi tiêu
            </Title>
            <Link
              className="text-label-lg text-primary font-medium underline underline-offset-4"
              to="/survey"
            >
              Xem chi tiết
            </Link>
          </div>
          <Body>
            Chọn một mức để cập nhật ngay gợi ý tiết kiệm, cảnh báo ngân sách và
            bài học.
          </Body>
          <TasteOptions
            current={tasteType}
            disabled={busy}
            onChoose={handleTasteChange}
          />
        </section>

        {/* Gemini phân loại khoản chi và gợi ý bài học */}
        <section
          aria-labelledby="gemini-title"
          className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Title as="h3" id="gemini-title">
              Gemini API key
            </Title>
            <span
              role="status"
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${hasGemini ? "bg-success-container text-on-success-container" : "bg-error-container text-on-error-container"}`}
            >
              <span
                aria-hidden="true"
                className={`size-2.5 shrink-0 rounded-full ${hasGemini ? "bg-success" : "bg-error"}`}
              />
              {hasGemini ? "Gemini đang bật" : "Gemini đang tắt"}
            </span>
          </div>
          <Body>
            {hasGemini && "Nhập khóa mới để thay thế. "}
            <GeminiDataNotice />
          </Body>
          {legacy && (
            <Body>
              Trình duyệt còn lưu khóa cũ. Ứng dụng không dùng khóa này. Chọn
              Xoá key hoặc bật khóa mới để xóa bản cũ.
            </Body>
          )}
          <GeminiKeyField
            value={geminiInput}
            disabled={busy}
            error={keyError}
            remember={remember}
            onRememberChange={handleRememberChange}
            onChange={(value) => {
              setGeminiInput(value);
              if (!value && hasGemini)
                setRemember(keyStorage === "localStorage");
              setKeyError(null);
              setError(null);
              setMessage(null);
            }}
          />
          <div className="gap-gutter-sm flex flex-wrap items-center">
            <Button
              variant="primary"
              showArrow={false}
              onClick={handleSaveGemini}
              disabled={busy}
            >
              Bật Gemini
            </Button>
            <Button
              variant="secondary"
              onClick={handleClearGemini}
              disabled={busy || (!hasGemini && !legacy && !geminiInput)}
            >
              Xoá key
            </Button>
          </div>
        </section>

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
              Xóa dữ liệu Xu Xinh, gỡ API key khỏi trình duyệt này và tắt
              Gemini. Khóa vẫn có hiệu lực tại Google.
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
                  <Title id="xoa-xac-nhan-title">
                    Xóa toàn bộ dữ liệu và API key?
                  </Title>
                  <Body id="xoa-xac-nhan-desc">
                    Xu Xinh sẽ xóa khoản chi, ngân sách, các chỉnh sửa phân
                    loại, hồ sơ, tiến độ học và API key đã lưu trong ứng dụng.
                    Thao tác này không thể hoàn tác.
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
