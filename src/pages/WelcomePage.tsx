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
  GeminiConnectCard,
  type KeyPhase,
} from "../components/welcome/GeminiConnectCard.tsx";
import { OnboardingStepper } from "../components/welcome/OnboardingStepper.tsx";
import { SkeletonCard } from "../components/ui/Feedback.tsx";
import { LogoHorizontal } from "../components/ui/Logo.tsx";
import { Body, Display } from "../components/ui/Typography.tsx";
import { isKeyRemembered, saveKey } from "../services/apiKey.ts";
import { validateGeminiKey } from "../services/geminiKeyValidation.ts";
import { getSavedProfile } from "../services/tasteService.ts";

// Màn Chào mừng — bước 1/2 onboarding theo Stitch: kết nối AI Gemini
// (không bắt buộc) trước khi vào Khảo sát khẩu vị (bước 2/2).

// Giữ trạng thái "Khoá hợp lệ" một nhịp ngắn để người dùng kịp thấy trước
// khi chuyển sang bước khảo sát.
const VALID_FEEDBACK_HOLD_MS = 500;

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

  const isBusy = phase === "checking" || phase === "valid";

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
        <OnboardingStepper />

        <section className="gap-gutter-sm flex flex-col items-center text-center">
          <Display accent="đến với Xu Xinh">Chào mừng</Display>
          <Body size="lg" className="text-pretty">
            Quản lý chi tiêu và học tài chính cho sinh viên
          </Body>
        </section>

        <GeminiConnectCard
          keyInput={keyInput}
          showKey={showKey}
          remember={remember}
          phase={phase}
          keyInputId={keyInputId}
          rememberId={rememberId}
          feedbackId={feedbackId}
          inputRef={inputRef}
          onKeyChange={handleKeyChange}
          onToggleShowKey={() => setShowKey((prev) => !prev)}
          onRememberChange={setRemember}
          onSkip={handleSkip}
          onSubmit={handleSubmit}
        />
      </div>
    </main>
  );
}
