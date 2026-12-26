import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { Navigate, useNavigate } from "react-router";
import {
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../components/ui/Button.tsx";
import { SkeletonCard } from "../components/ui/Feedback.tsx";
import { LogoHorizontal } from "../components/ui/Logo.tsx";
import { Body, Display, Title } from "../components/ui/Typography.tsx";
import { cn } from "../components/ui/cn.ts";
import { isKeyRemembered, saveKey } from "../services/apiKey.ts";
import { validateGeminiKey } from "../services/geminiKeyValidation.ts";
import { getSavedProfile } from "../services/tasteService.ts";

// Màn Chào mừng — bước 1/2 onboarding theo Stitch: kết nối AI Gemini
// (không bắt buộc) trước khi vào Khảo sát khẩu vị (bước 2/2). Khoá chỉ được
// lưu sau khi kiểm tra hợp lệ; bỏ qua hoặc để trống ô khoá thì đi thẳng sang
// khảo sát và ứng dụng chạy bằng quy tắc từ khoá.

type KeyPhase =
  | "idle"
  | "checking"
  | "valid"
  | "invalid"
  | "unknown"
  | "save-error";

const API_KEY_HELP_URL = "https://aistudio.google.com/app/apikey";
// Giữ trạng thái "Khoá hợp lệ" một nhịp ngắn để người dùng kịp thấy trước
// khi chuyển sang bước khảo sát.
const VALID_FEEDBACK_HOLD_MS = 500;

const INVALID_MESSAGE =
  "Khoá không đúng hoặc đã hết hạn mức. Bạn vẫn có thể bỏ qua.";
const UNKNOWN_MESSAGE =
  "Chưa kiểm tra được khoá (có thể do mất mạng). Bạn vẫn có thể bỏ qua hoặc thử lại.";
const SAVE_ERROR_MESSAGE =
  "Không lưu được khoá vào trình duyệt. Bạn vẫn có thể bỏ qua hoặc thử lại.";

const CARD_BORDER_BY_PHASE: Record<KeyPhase, string> = {
  idle: "border-outline-variant",
  checking: "border-outline-variant",
  valid: "border-success",
  invalid: "border-error",
  unknown: "border-outline-variant",
  "save-error": "border-error",
};

export default function WelcomePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  const [keyInput, setKeyInput] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [remember, setRemember] = useState(() => isKeyRemembered());
  const [phase, setPhase] = useState<KeyPhase>("idle");

  const baseId = useId();
  const keyInputId = `${baseId}-key`;
  const rememberId = `${baseId}-remember`;
  const feedbackId = `${baseId}-feedback`;
  const inputRef = useRef<HTMLInputElement>(null);
  const attemptRef = useRef(0);

  // Đã có profile (đã qua onboarding) thì không kẹt ở màn Chào mừng.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await getSavedProfile();
        if (active && profile) setHasProfile(true);
      } catch {
        // Chưa đọc được DB thì cứ hiện màn chào mừng
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      attemptRef.current += 1;
    };
  }, []);

  const isChecking = phase === "checking";
  const isValid = phase === "valid";
  const isInvalid = phase === "invalid";
  const isBusy = isChecking || isValid;
  const hasFeedbackMessage = phase !== "idle" && !isChecking;

  function handleKeyChange(event: ChangeEvent<HTMLInputElement>) {
    setKeyInput(event.currentTarget.value);
    // Người dùng sửa khoá thì huỷ lần kiểm tra đang chạy và xoá trạng thái cũ.
    attemptRef.current += 1;
    if (phase !== "idle") setPhase("idle");
  }

  function handleSkip() {
    attemptRef.current += 1;
    navigate("/survey");
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const key = keyInput.trim();
    // Ô trống: coi như bỏ qua, không lưu gì.
    if (!key) {
      navigate("/survey");
      return;
    }

    const attempt = attemptRef.current + 1;
    attemptRef.current = attempt;
    setPhase("checking");
    const result = await validateGeminiKey(key);
    if (attemptRef.current !== attempt) return;

    if (result.status === "invalid") {
      setPhase("invalid");
      inputRef.current?.focus();
      return;
    }
    if (result.status === "unknown") {
      setPhase("unknown");
      return;
    }

    setPhase("valid");
    if (!saveKey(key, remember)) {
      setPhase("save-error");
      return;
    }
    await new Promise((resolve) =>
      window.setTimeout(resolve, VALID_FEEDBACK_HOLD_MS),
    );
    if (attemptRef.current !== attempt) return;
    navigate("/survey");
  }

  if (loading) {
    return (
      <main className="px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section gap-gutter-md mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center">
        <span role="status" className="sr-only">
          Đang tải...
        </span>
        <SkeletonCard />
        <SkeletonCard />
      </main>
    );
  }

  if (hasProfile) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section mx-auto min-h-screen w-full max-w-2xl">
      <header className="flex justify-center">
        <LogoHorizontal className="mb-gutter-lg w-44 sm:w-52" />
      </header>

      <div className="animate-fade-in gap-gutter-lg flex flex-col">
        <nav aria-label="Tiến trình bắt đầu">
          <ol className="gap-gutter-xs sm:gap-gutter-sm flex flex-wrap items-center justify-center">
            <li className="gap-gutter-xs flex items-center">
              <span
                aria-current="step"
                className="bg-primary-soft text-on-primary-soft text-label-md sm:text-label-lg px-gutter-md py-gutter-sm inline-flex items-center rounded-full font-medium"
              >
                Bước 1/2: Kết nối AI
              </span>
              <ChevronRight
                className="text-on-surface-variant size-4 shrink-0"
                aria-hidden="true"
              />
            </li>
            <li>
              <span className="bg-surface-container-low text-on-surface-variant text-label-md sm:text-label-lg px-gutter-md py-gutter-sm inline-flex items-center rounded-full font-medium">
                Bước 2/2: Khảo sát khẩu vị
              </span>
            </li>
          </ol>
        </nav>

        <section className="gap-gutter-sm flex flex-col items-center text-center">
          <Display accent="đến với Xu Xinh">Chào mừng</Display>
          <Body size="lg" className="text-pretty">
            Quản lý chi tiêu và học tài chính cho sinh viên
          </Body>
        </section>

        <section
          aria-labelledby="gemini-connect-title"
          className={cn(
            "bg-surface-container-lowest gap-gutter-lg p-gutter-lg sm:p-gutter-xl shadow-elevation-2 flex flex-col rounded-2xl border-2",
            CARD_BORDER_BY_PHASE[phase],
          )}
        >
          <div className="gap-gutter-md flex items-start">
            <span className="bg-primary-soft text-on-primary-soft grid size-12 shrink-0 place-items-center rounded-xl">
              <KeyRound className="size-6 shrink-0" aria-hidden="true" />
            </span>
            <div className="gap-gutter-xs flex min-w-0 flex-col">
              <Title as="h2" id="gemini-connect-title" size="lg">
                Kết nối AI Gemini (không bắt buộc)
              </Title>
              <Body className="text-pretty">
                Khoá giúp Xu Xinh phân loại khoản chi chính xác hơn. Không có
                khoá, ứng dụng vẫn chạy bằng quy tắc từ khoá.
              </Body>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="gap-gutter-lg flex flex-col"
          >
            <div className="gap-gutter-md flex flex-col">
              <div className="gap-gutter-xs flex flex-col">
                <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
                  <label
                    htmlFor={keyInputId}
                    className="text-label-lg text-on-surface font-medium"
                  >
                    Khoá API Gemini
                  </label>
                  <a
                    href={API_KEY_HELP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="text-label-md text-primary focus-visible:ring-primary gap-gutter-xs inline-flex min-h-8 items-center rounded-sm font-medium hover:underline focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                  >
                    <CircleHelp
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    Cách lấy khoá
                  </a>
                </div>

                <div className="relative flex items-center">
                  <input
                    ref={inputRef}
                    id={keyInputId}
                    name="gemini-api-key"
                    type={showKey ? "text" : "password"}
                    value={keyInput}
                    onChange={handleKeyChange}
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder="Dán khoá API Gemini của bạn"
                    aria-invalid={isInvalid || undefined}
                    aria-describedby={
                      hasFeedbackMessage ? feedbackId : undefined
                    }
                    className={cn(
                      "py-gutter-sm text-body-md min-h-11 w-full rounded-lg border pr-14 pl-gutter-md font-normal transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus:ring-2 focus:outline-none",
                      isInvalid
                        ? "border-error bg-error-container text-on-error-container placeholder:text-on-error-container/70 focus:border-error focus:ring-error-container"
                        : "border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-primary-soft",
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((prev) => !prev)}
                    aria-label={showKey ? "Ẩn khoá" : "Hiện khoá"}
                    aria-pressed={showKey}
                    className="text-on-surface-variant hover:bg-secondary-container focus-visible:ring-primary right-gutter-xs absolute grid size-11 place-items-center rounded-full transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-2 focus-visible:outline-none"
                  >
                    {showKey ? (
                      <EyeOff className="size-5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Eye className="size-5 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {isValid && (
                  <p
                    id={feedbackId}
                    role="status"
                    className="text-label-lg text-success gap-gutter-xs mt-gutter-xs inline-flex items-center font-medium"
                  >
                    <CircleCheck
                      className="size-5 shrink-0"
                      aria-hidden="true"
                    />
                    Khoá hợp lệ
                  </p>
                )}
                {isInvalid && (
                  <div
                    id={feedbackId}
                    role="alert"
                    className="bg-error-container text-on-error-container text-body-md gap-gutter-sm px-gutter-md py-gutter-sm mt-gutter-xs flex items-start rounded-xl font-normal"
                  >
                    <CircleAlert
                      className="mt-0.5 size-5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{INVALID_MESSAGE}</span>
                  </div>
                )}
                {phase === "unknown" && (
                  <div
                    id={feedbackId}
                    role="alert"
                    className="bg-warning-container text-on-warning-container text-body-md gap-gutter-sm px-gutter-md py-gutter-sm mt-gutter-xs flex items-start rounded-xl font-normal"
                  >
                    <CircleAlert
                      className="mt-0.5 size-5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{UNKNOWN_MESSAGE}</span>
                  </div>
                )}
                {phase === "save-error" && (
                  <div
                    id={feedbackId}
                    role="alert"
                    className="bg-error-container text-on-error-container text-body-md gap-gutter-sm px-gutter-md py-gutter-sm mt-gutter-xs flex items-start rounded-xl font-normal"
                  >
                    <CircleAlert
                      className="mt-0.5 size-5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{SAVE_ERROR_MESSAGE}</span>
                  </div>
                )}
              </div>

              <label
                htmlFor={rememberId}
                className="text-body-md text-on-surface gap-gutter-sm py-gutter-xs inline-flex cursor-pointer items-center self-start font-normal"
              >
                <input
                  id={rememberId}
                  type="checkbox"
                  checked={remember}
                  onChange={(event) =>
                    setRemember(event.currentTarget.checked)
                  }
                  className="accent-primary size-4 shrink-0"
                />
                Ghi nhớ trên máy này
              </label>

              <div className="bg-surface-container-low gap-gutter-sm px-gutter-md py-gutter-sm text-body-md text-on-surface-variant flex items-start rounded-xl font-normal">
                <ShieldCheck
                  className="text-primary mt-0.5 size-5 shrink-0"
                  aria-hidden="true"
                />
                <p className="min-w-0">
                  Chỉ mô tả khoản chi được gửi cho AI để phân loại; số tiền và
                  dữ liệu khác không được gửi đi. Gói miễn phí của Google có
                  thể dùng dữ liệu để cải thiện sản phẩm.
                </p>
              </div>
            </div>

            <div className="gap-gutter-sm flex flex-col sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                onClick={handleSkip}
                fullWidth
                className="sm:flex-1"
              >
                Bỏ qua, dùng quy tắc từ khoá
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isBusy}
                fullWidth
                className="sm:flex-1"
              >
                {isChecking
                  ? "Đang kiểm tra khoá..."
                  : "Lưu khoá và tiếp tục"}
              </Button>
            </div>
          </form>

          <p className="text-label-md text-on-surface-variant text-center font-medium">
            Bạn có thể thêm khoá sau trong Cài đặt
          </p>
        </section>
      </div>
    </main>
  );
}
