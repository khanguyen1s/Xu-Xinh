import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { AiAutoClassifyCard } from "../components/settings/AiAutoClassifyCard.tsx";
import { CategoryListCard } from "../components/settings/CategoryListCard.tsx";
import { ClearAllDataModal } from "../components/settings/ClearAllDataModal.tsx";
import { DataBackupCard } from "../components/settings/DataBackupCard.tsx";
import { GeminiApiKeyCard } from "../components/settings/GeminiApiKeyCard.tsx";
import { TasteProfileCard } from "../components/settings/TasteProfileCard.tsx";
import { LogoMark } from "../components/ui/Logo.tsx";
import { Body, Display } from "../components/ui/Typography.tsx";
import {
  getAiSuggestionsEnabled,
  setAiSuggestionsEnabled,
} from "../services/aiPreference.ts";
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
import {
  DEFAULT_TASTE_TYPE,
  getSavedProfile,
  tasteResultFromProfile,
} from "../services/tasteService.ts";
import type { SpendingType } from "../utils/db.ts";

// Trang Cài đặt theo Stitch (project 6161199684367079146): lưới 12 cột kiểu
// bento, kết quả thao tác hiện bằng banner trên đầu trang.

export default function SettingsPage() {
  const navigate = useNavigate();
  const [geminiInput, setGeminiInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [rememberKey, setRememberKey] = useState(() => isKeyRemembered());
  const [keyRemembered, setKeyRemembered] = useState(() => isKeyRemembered());
  const [hasGemini, setHasGemini] = useState(() => hasKey());
  const [keyError, setKeyError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(() => getAiSuggestionsEnabled());
  const [tasteType, setTasteType] = useState<SpendingType>(DEFAULT_TASTE_TYPE);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Đọc khẩu vị đã lưu một lần lúc mở trang; chưa có hồ sơ dùng mức Cân bằng.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await getSavedProfile();
        if (active && profile) {
          setTasteType(tasteResultFromProfile(profile).type);
        }
      } catch {
        // Không đọc được hồ sơ thì giữ khẩu vị mặc định Cân bằng
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleAiToggle(checked: boolean) {
    setAiSuggestionsEnabled(checked);
    setAiEnabled(checked);
  }

  function syncKeyState() {
    setHasGemini(hasKey());
    setKeyRemembered(isKeyRemembered());
    setRememberKey(isKeyRemembered());
  }

  function handleSaveGemini() {
    const key = geminiInput.trim();
    if (!key) {
      setKeyError("Chưa nhập khoá API Gemini.");
      setError(null);
      setMessage(null);
      return;
    }
    if (!/^[!-~]+$/.test(key) || key.includes("://")) {
      setKeyError("Chỉ nhập API key, không kèm đường dẫn hay khoảng trắng.");
      setError(null);
      setMessage(null);
      return;
    }
    const cleared = saveKey(key, rememberKey);
    setKeyError(null);
    setGeminiInput("");
    syncKeyState();
    if (!hasKey()) {
      setMessage(null);
      setError(
        "Không lưu được khoá API. Hãy kiểm tra quyền lưu trữ của trình duyệt.",
      );
      return;
    }
    setError(
      cleared ? null : "Không thể xóa hết bản lưu cũ trong trình duyệt.",
    );
    setMessage(
      isKeyRemembered()
        ? "Đã bật Gemini và ghi nhớ khoá trên máy này."
        : "Đã bật Gemini cho phiên mở trang này (không ghi nhớ trên máy).",
    );
  }

  function handleClearGemini() {
    const cleared = clearKey();
    setGeminiInput("");
    setKeyError(null);
    syncKeyState();
    setError(
      cleared ? null : "Không thể xóa hết bản lưu cũ trong trình duyệt.",
    );
    setMessage(
      hasKey()
        ? "Gemini vẫn đang bật cho phiên mở trang này."
        : "Đã tắt Gemini.",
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

  async function handleClearAllData() {
    setConfirmingDelete(false);
    setMessage(null);
    setBusy(true);
    setError(null);
    try {
      const { keysCleared } = await clearAllData();
      setGeminiInput("");
      setKeyError(null);
      syncKeyState();
      if (keysCleared) {
        setMessage(
          "Đã xóa dữ liệu Xu Xinh và API key trên trình duyệt này. Gemini đã tắt.",
        );
      } else {
        setError(
          "Đã xóa dữ liệu và tắt Gemini, nhưng trình duyệt chặn xóa khóa cũ. Hãy kiểm tra quyền lưu trữ và thử lại.",
        );
      }
    } catch {
      setError("Xóa dữ liệu thất bại.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Cài đặt"
      className="gap-gutter-lg mx-auto flex w-full max-w-6xl flex-col"
    >
      <header className="gap-gutter-xs flex flex-col">
        <Display className="gap-gutter-sm flex items-center">
          <LogoMark className="size-9" />
          <span>
            Cài <span className="text-on-surface-variant">đặt</span>
          </span>
        </Display>
        <Body>Tuỳ chỉnh Xu Xinh theo cách của bạn</Body>
      </header>

      {/* Banner trên đầu trang — không đặt banner trong từng phần */}
      {message && (
        <p
          role="status"
          className="bg-success-container text-on-success-container px-gutter-md py-gutter-sm text-body-md rounded-lg"
        >
          {message}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="bg-error-container text-on-error-container px-gutter-md py-gutter-sm text-body-md rounded-lg"
        >
          {error}
        </p>
      )}

      <div className="gap-gutter-lg grid grid-cols-1 items-start lg:grid-cols-12">
        <AiAutoClassifyCard enabled={aiEnabled} onToggle={handleAiToggle} />

        <TasteProfileCard
          tasteType={tasteType}
          onRedoSurvey={() => navigate("/survey")}
        />

        <GeminiApiKeyCard
          geminiInput={geminiInput}
          showKey={showKey}
          rememberKey={rememberKey}
          keyRemembered={keyRemembered}
          hasGemini={hasGemini}
          keyError={keyError}
          busy={busy}
          onInputChange={(value) => {
            setGeminiInput(value);
            setKeyError(null);
            setError(null);
            setMessage(null);
          }}
          onToggleShowKey={() => setShowKey((prev) => !prev)}
          onRememberKeyChange={setRememberKey}
          onSave={handleSaveGemini}
          onClear={handleClearGemini}
        />

        <DataBackupCard
          busy={busy}
          fileInputRef={fileInputRef}
          onExport={handleExport}
          onImport={handleImport}
          onRequestDeleteAll={() => setConfirmingDelete(true)}
        />

        <CategoryListCard />

        {/* Về Xu Xinh — footer full hàng */}
        <section
          aria-label="Về Xu Xinh"
          className="border-outline-variant gap-gutter-sm pt-gutter-md col-span-full flex w-full items-center self-start border-t"
        >
          <LogoMark className="size-8" />
          <span className="text-title-md text-on-surface font-medium">
            Xu Xinh
          </span>
          <span className="text-label-md text-on-surface-variant font-medium">
            Phiên bản 1.0
          </span>
        </section>
      </div>

      {confirmingDelete && (
        <ClearAllDataModal
          onCancel={() => setConfirmingDelete(false)}
          onConfirm={handleClearAllData}
        />
      )}
    </section>
  );
}
