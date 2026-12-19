import { useState, type ChangeEvent } from "react";
import {
  clearGroqKey,
  clearKey,
  hasGroqKey,
  hasKey,
  isGroqKeyRemembered,
  isKeyRemembered,
  saveGroqKey,
  saveKey,
} from "../services/apiKey.ts";
import {
  buildBackup,
  clearAllData,
  importBackupText,
} from "../services/backupService.ts";
import { LogoMark } from "../components/ui/Logo.tsx";

const inputClassName =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:border-emerald-500";

export default function SettingsPage() {
  const [geminiInput, setGeminiInput] = useState("");
  const [groqInput, setGroqInput] = useState("");
  const [remember, setRemember] = useState(
    () => isKeyRemembered() || isGroqKeyRemembered(),
  );
  const [hasGemini, setHasGemini] = useState(() => hasKey());
  const [hasGroq, setHasGroq] = useState(() => hasGroqKey());
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function refreshKeyStatus() {
    setHasGemini(hasKey());
    setHasGroq(hasGroqKey());
  }

  function handleSaveGemini() {
    if (!geminiInput.trim()) {
      setError("Chưa nhập Gemini API key.");
      setMessage(null);
      return;
    }
    saveKey(geminiInput, remember);
    setGeminiInput("");
    refreshKeyStatus();
    setError(null);
    setMessage("Đã lưu Gemini API key.");
  }

  function handleSaveGroq() {
    if (!groqInput.trim()) {
      setError("Chưa nhập Groq API key.");
      setMessage(null);
      return;
    }
    saveGroqKey(groqInput, remember);
    setGroqInput("");
    refreshKeyStatus();
    setError(null);
    setMessage("Đã lưu Groq API key.");
  }

  function handleClearGemini() {
    clearKey();
    refreshKeyStatus();
    setError(null);
    setMessage("Đã xóa Gemini API key.");
  }

  function handleClearGroq() {
    clearGroqKey();
    refreshKeyStatus();
    setError(null);
    setMessage("Đã xóa Groq API key.");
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
        `Đã nhập sao lưu: ${counts.expenses} khoản chi, ${counts.budgets} ngân sách, ${counts.corrections} mục sửa nhóm${counts.profile ? ", có khẩu vị" : ""}.`,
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

  async function handleClearAllData() {
    if (
      !window.confirm(
        "Xóa toàn bộ khoản chi, ngân sách, mục sửa nhóm và khẩu vị đã lưu trên trình duyệt này?",
      )
    ) {
      return;
    }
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
    <main className="mx-auto min-h-screen w-full max-w-xl px-4 py-6 sm:py-10">
      <h1 className="flex items-center gap-3 text-2xl font-bold sm:text-3xl">
        <LogoMark className="size-9" />
        Cài đặt
      </h1>

      {message && (
        <p
          role="status"
          className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          {message}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <section className="mt-6 space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold">API key cho AI phân loại</h2>
          <p className="mt-1 text-sm text-gray-600">
            Key chỉ lưu trong trình duyệt này: mặc định ở bộ nhớ phiên (tắt tab
            là mất), chỉ lưu lâu dài khi chọn ghi nhớ. Không có key thì app vẫn
            phân loại bằng quy tắc từ khóa. Không dùng máy dùng chung cho key
            quan trọng.
          </p>
        </div>

        <div>
          <label htmlFor="gemini-key" className="font-medium">
            Gemini API key
          </label>
          <p className="mt-0.5 text-sm text-gray-500">
            {hasGemini
              ? `Đã lưu${isKeyRemembered() ? " (ghi nhớ trên thiết bị)" : ""}. Nhập key mới để thay thế.`
              : "Chưa lưu key nào."}
          </p>
          <input
            id="gemini-key"
            type="password"
            autoComplete="off"
            value={geminiInput}
            onChange={(event) => setGeminiInput(event.target.value)}
            placeholder="Dán Gemini API key"
            className={`${inputClassName} mt-2`}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={handleSaveGemini}
              className="rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700"
            >
              Lưu Gemini key
            </button>
            <button
              type="button"
              onClick={handleClearGemini}
              disabled={!hasGemini}
              className="rounded-lg border border-gray-300 px-3 py-2 font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xóa Gemini key
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="groq-key" className="font-medium">
            Groq API key (tùy chọn)
          </label>
          <p className="mt-0.5 text-sm text-gray-500">
            {hasGroq
              ? `Đã lưu${isGroqKeyRemembered() ? " (ghi nhớ trên thiết bị)" : ""}. Nhập key mới để thay thế.`
              : "Chưa lưu key nào. Groq chỉ là phương án dự phòng khi Gemini lỗi."}
          </p>
          <input
            id="groq-key"
            type="password"
            autoComplete="off"
            value={groqInput}
            onChange={(event) => setGroqInput(event.target.value)}
            placeholder="Dán Groq API key (tùy chọn)"
            className={`${inputClassName} mt-2`}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={handleSaveGroq}
              className="rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700"
            >
              Lưu Groq key
            </button>
            <button
              type="button"
              onClick={handleClearGroq}
              disabled={!hasGroq}
              className="rounded-lg border border-gray-300 px-3 py-2 font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xóa Groq key
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={remember}
            onChange={(event) => setRemember(event.target.checked)}
            className="accent-emerald-600"
          />
          Ghi nhớ key trên thiết bị này (lưu lâu dài thay vì chỉ phiên hiện tại)
        </label>
      </section>

      <section className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Sao lưu dữ liệu</h2>
        <p className="text-sm text-gray-600">
          File sao lưu chỉ gồm khoản chi, ngân sách, mục sửa nhóm và khẩu vị —
          không chứa API key. File nhập vào sẽ được kiểm tra định dạng trước khi
          ghi đè dữ liệu hiện tại.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleExport}
            disabled={busy}
            className="rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Xuất file sao lưu
          </button>
          <label className="cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-center font-semibold text-gray-700 hover:bg-gray-50">
            Nhập file sao lưu
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              disabled={busy}
              className="hidden"
            />
          </label>
        </div>
      </section>

      <section className="mt-6 space-y-3 rounded-2xl border border-red-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-red-700">
          Xóa toàn bộ dữ liệu
        </h2>
        <p className="text-sm text-gray-600">
          Xóa hết dữ liệu đã lưu trên trình duyệt này. API key không bị xóa
          theo.
        </p>
        <button
          type="button"
          onClick={handleClearAllData}
          disabled={busy}
          className="rounded-lg border border-red-300 px-3 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Xóa toàn bộ dữ liệu
        </button>
      </section>
    </main>
  );
}
