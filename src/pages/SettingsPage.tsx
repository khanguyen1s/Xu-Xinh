import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import {
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  PartyPopper,
  PiggyBank,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  type LucideIcon,
} from "lucide-react";
import { CATEGORY_ICONS } from "../components/expenseMeta.tsx";
import { Button } from "../components/ui/Button.tsx";
import { InputField } from "../components/ui/InputField.tsx";
import { LogoMark } from "../components/ui/Logo.tsx";
import { Toggle } from "../components/ui/Toggle.tsx";
import { Body, Display, Label, Title } from "../components/ui/Typography.tsx";
import { CATEGORY_CHIP_COLORS } from "../components/ui/categoryColors.ts";
import { cn } from "../components/ui/cn.ts";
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
  TASTE_PROFILES,
  getSavedProfile,
  tasteResultFromProfile,
} from "../services/tasteService.ts";
import { CATEGORIES, type SpendingType } from "../utils/db.ts";

// Trang Cài đặt theo Stitch (project 6161199684367079146): lưới 12 cột kiểu
// bento, desktop 6/6/6/12/7+5 (Phân loại tự động + Khẩu vị chi tiêu cùng
// hàng; Khoá API Gemini; Nhóm chi tiêu; Dữ liệu + Về Xu Xinh gọn cùng hàng).
// Mọi thẻ dùng shadow-elevation-2 và không kéo giãn chiều cao (items-start).
// Vòng này chỉ có Gemini — Groq đã bị loại bỏ theo quyết định dự án; xoá toàn
// bộ dữ liệu xác nhận bằng modal role="alertdialog". Kết quả thao tác hiện
// bằng banner trên ĐẦU trang (không đặt banner trong từng phần).

const CARD_CLASSES =
  "border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-elevation-2";

const TASTE_ICONS: Record<SpendingType, LucideIcon> = {
  saving: PiggyBank,
  balanced: Scale,
  relaxed: PartyPopper,
};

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

  const taste = TASTE_PROFILES[tasteType];
  const TasteIcon = TASTE_ICONS[tasteType];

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

  // Xác nhận xoá toàn bộ dữ liệu trong modal (role="alertdialog") theo màn
  // hình Stitch "Xác nhận xoá toàn bộ dữ liệu" — thay cho window.confirm.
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
        {/* 1. Phân loại tự động — bật/tắt gợi ý nhóm bằng AI */}
        <section
          aria-labelledby="phan-loai-title"
          className={cn(CARD_CLASSES, "gap-gutter-md lg:col-span-6")}
        >
          <div className="gap-gutter-sm flex items-start">
            <span
              className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <Sparkles className="size-5" />
            </span>
            <div className="gap-gutter-xs flex flex-col">
              <Title as="h2" id="phan-loai-title">
                Phân loại tự động
              </Title>
              <Body>
                Khi để trống nhóm lúc thêm khoản chi, hệ thống sẽ tự động gợi ý
                nhóm phù hợp theo mô tả.
              </Body>
            </div>
          </div>
          <div className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-md flex items-center justify-between rounded-xl">
            <span className="text-label-lg text-on-surface font-medium">
              Dùng AI gợi ý nhóm cho khoản chi
            </span>
            <Toggle
              checked={aiEnabled}
              onChange={handleAiToggle}
              label="Dùng AI gợi ý nhóm cho khoản chi"
            />
          </div>
        </section>

        {/* 2. Khẩu vị chi tiêu — thẻ ngang gọn, không kéo giãn */}
        <section
          aria-labelledby="khau-vi-title"
          className={cn(CARD_CLASSES, "lg:col-span-6")}
        >
          <div className="gap-gutter-md flex flex-wrap items-center">
            <span
              className="bg-primary-soft text-on-primary-soft inline-flex size-11 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <TasteIcon className="size-5.5" />
            </span>
            <div className="gap-gutter-xs flex min-w-0 flex-1 flex-col">
              <Label as="h2" id="khau-vi-title" size="lg" tone="default">
                Khẩu vị chi tiêu
              </Label>
              <p className="text-title-lg text-on-surface font-medium">
                {taste.label}
              </p>
              <Body>
                Tiết kiệm {taste.savingRatePercent}% • Cảnh báo{" "}
                {taste.warningThresholdPercent}%
              </Body>
            </div>
            <Button
              variant="tertiary"
              onClick={() => navigate("/survey")}
              className="shrink-0"
            >
              Làm lại khảo sát
            </Button>
          </div>
        </section>

        {/* 3. Khoá API Gemini */}
        <section
          aria-labelledby="gemini-title"
          className={cn(CARD_CLASSES, "gap-gutter-md lg:col-span-6")}
        >
          <div className="gap-gutter-sm flex items-start">
            <span
              className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
              aria-hidden="true"
            >
              <KeyRound className="size-5" />
            </span>
            <div className="gap-gutter-xs flex flex-col">
              <Title as="h2" id="gemini-title">
                Khoá API Gemini
              </Title>
              <Body>
                Khoá giúp Xu Xinh tự phân loại khoản chi. Không có khoá, web vẫn
                chạy bằng quy tắc từ khoá.
              </Body>
            </div>
          </div>

          <p
            aria-live="polite"
            className="text-label-md text-on-surface-variant gap-x-gutter-xs flex flex-wrap items-center font-medium"
          >
            <span
              className={cn(
                "size-2 shrink-0 rounded-full",
                hasGemini ? "bg-success" : "bg-outline",
              )}
              aria-hidden="true"
            />
            {hasGemini ? (
              <>
                Gemini đang bật{" "}
                <span className="font-normal">
                  {`(${keyRemembered ? "đã ghi nhớ trên máy này" : "chỉ trong phiên mở trang này"})`}
                </span>
              </>
            ) : (
              "Gemini chưa bật"
            )}
          </p>

          <div className="gap-gutter-sm flex flex-col">
            <div className="relative">
              <InputField
                label="Khoá API Gemini"
                disabled={busy}
                type={showKey ? "text" : "password"}
                className="pr-12!"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={geminiInput}
                error={keyError}
                onChange={(event) => {
                  setGeminiInput(event.currentTarget.value);
                  setKeyError(null);
                  setError(null);
                  setMessage(null);
                }}
                placeholder="Nhập hoặc dán khoá API Gemini"
                hint={
                  geminiInput.trim()
                    ? "Đã nhận khoá. Nhấn Lưu để sử dụng."
                    : "Nhập hoặc dán khoá bằng Ctrl+V."
                }
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? "Ẩn khoá API" : "Hiện khoá API"}
                aria-pressed={showKey}
                disabled={busy}
                className="text-on-surface-variant hover:bg-surface-container focus-visible:ring-primary absolute top-6 right-1.5 inline-flex size-9 items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {showKey ? (
                  <EyeOff className="size-5" aria-hidden="true" />
                ) : (
                  <Eye className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
              <label className="text-label-lg text-on-surface gap-gutter-sm inline-flex items-center font-medium">
                <input
                  type="checkbox"
                  checked={rememberKey}
                  onChange={(event) =>
                    setRememberKey(event.currentTarget.checked)
                  }
                  disabled={busy}
                  className="accent-primary size-4 rounded"
                />
                Ghi nhớ trên máy này
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-label-md text-primary gap-gutter-xs inline-flex items-center font-medium hover:underline"
              >
                Cách lấy khoá
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="bg-surface-container-low p-gutter-md gap-gutter-sm flex items-start rounded-xl">
              <ShieldCheck
                className="text-on-primary-soft mt-0.5 size-4.5 shrink-0"
                aria-hidden="true"
              />
              <p className="text-label-md text-on-surface-variant font-normal">
                Khoá chỉ được lưu trên trình duyệt của bạn. Khi bật Gemini, chỉ
                mô tả khoản chi được gửi cho AI, không gửi thông tin cá nhân.
              </p>
            </div>
          </div>

          <div className="gap-gutter-sm flex flex-wrap items-center">
            <Button
              variant="primary"
              showArrow={false}
              onClick={handleSaveGemini}
              disabled={busy}
            >
              Lưu
            </Button>
            <Button
              variant="secondary"
              onClick={handleClearGemini}
              disabled={busy || (!hasGemini && !geminiInput)}
            >
              Xoá khoá
            </Button>
          </div>
        </section>

        {/* 4. Nhóm chi tiêu — chỉ xem, màu chip mặc định từ CATEGORY_CHIP_COLORS */}
        <section
          aria-labelledby="nhom-chi-tieu-title"
          className={cn(CARD_CLASSES, "gap-gutter-md lg:col-span-12")}
        >
          <div className="gap-gutter-sm flex flex-wrap items-start justify-between">
            <div className="gap-gutter-xs flex flex-col">
              <Title as="h2" id="nhom-chi-tieu-title">
                Nhóm chi tiêu
              </Title>
              <Body>
                Danh sách 11 nhóm chi tiêu mặc định của Xu Xinh (chỉ xem).
              </Body>
            </div>
            <span className="bg-surface-container-low text-on-surface-variant px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium">
              {CATEGORIES.length} nhóm
            </span>
          </div>
          <ul className="gap-gutter-sm grid sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const chipColors = CATEGORY_CHIP_COLORS[category];
              return (
                <li
                  key={category}
                  className="bg-surface-container-low px-gutter-md py-gutter-sm gap-gutter-sm flex items-center rounded-xl"
                >
                  <span
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: chipColors.background,
                      color: chipColors.color,
                    }}
                    aria-hidden="true"
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span className="text-body-md text-on-surface font-medium">
                    {category}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 5. Dữ liệu — sao lưu / khôi phục / xoá toàn bộ */}
        <section
          aria-labelledby="du-lieu-title"
          className={cn(CARD_CLASSES, "gap-gutter-md lg:col-span-7")}
        >
          <div className="gap-gutter-xs flex flex-col">
            <Title as="h2" id="du-lieu-title">
              Dữ liệu
            </Title>
            <Body>
              Sao lưu dữ liệu Xu Xinh ra file, khôi phục từ file sao lưu hoặc xoá
              toàn bộ dữ liệu trên trình duyệt này.
            </Body>
          </div>
          <div className="gap-gutter-sm flex flex-wrap items-center">
            <Button
              variant="secondary"
              iconLeft={Download}
              onClick={handleExport}
              disabled={busy}
            >
              Xuất dữ liệu
            </Button>
            <Button
              variant="secondary"
              iconLeft={Upload}
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
            >
              Nhập dữ liệu
            </Button>
            <Button
              variant="destructive"
              iconLeft={Trash2}
              onClick={() => setConfirmingDelete(true)}
              disabled={busy}
            >
              Xoá toàn bộ dữ liệu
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
          <p className="text-label-md text-on-surface-variant font-normal">
            File sao lưu không chứa khoá API.
          </p>
        </section>

        {/* 6. Về Xu Xinh — hàng gọn cùng hàng Dữ liệu, không stretch */}
        <section
          aria-label="Về Xu Xinh"
          className="border-outline-variant gap-gutter-sm pt-gutter-md flex items-center self-start border-t lg:col-span-5"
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

      {/* 7. Modal xác nhận xoá toàn bộ dữ liệu — desktop modal, mobile bottom sheet */}
      {confirmingDelete && (
        <div
          className="animate-fade-in bg-black/30 fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-gutter-md"
          onClick={() => setConfirmingDelete(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setConfirmingDelete(false);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="xoa-xac-nhan-title"
            aria-describedby="xoa-xac-nhan-desc"
            onClick={(event) => event.stopPropagation()}
            className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md animate-sheet-up sm:animate-modal-in flex w-full flex-col rounded-t-2xl border shadow-elevation-3 sm:max-w-md sm:rounded-2xl"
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
                  Toàn bộ khoản chi và ngân sách sẽ bị xoá và không thể hoàn tác.
                  Xu Xinh cũng sẽ xoá các chỉnh sửa phân loại, hồ sơ khẩu vị,
                  tiến độ học và API key đã lưu trong ứng dụng.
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
                Xoá
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
