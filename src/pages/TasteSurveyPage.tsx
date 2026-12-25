import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  CircleCheck,
  PartyPopper,
  PiggyBank,
  RotateCcw,
  Scale,
  type LucideIcon,
} from "lucide-react";
import {
  LIKERT_OPTIONS,
  SURVEY_QUESTIONS,
  TASTE_PROFILES,
  getSavedProfile,
  saveTasteSurvey,
  skipTasteSurvey,
  tasteResultFromProfile,
  type TasteAnswers,
  type TasteResult,
} from "../services/tasteService.ts";
import { LogoHorizontal } from "../components/ui/Logo.tsx";
import { Button } from "../components/ui/Button.tsx";
import { SkeletonCard } from "../components/ui/Feedback.tsx";
import { MascotXu } from "../components/ui/MascotXu.tsx";
import { Body, Display, Label, Title } from "../components/ui/Typography.tsx";
import { cn } from "../components/ui/cn.ts";
import type { SpendingType } from "../utils/db.ts";

const TASTE_ICONS: Record<SpendingType, LucideIcon> = {
  saving: PiggyBank,
  balanced: Scale,
  relaxed: PartyPopper,
};

export default function TasteSurveyPage() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<TasteAnswers>({});
  const [result, setResult] = useState<TasteResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Wizard theo Stitch: màn Mở đầu -> từng câu một -> kết quả
  const [stage, setStage] = useState<"intro" | "questions">("intro");
  const [stepIndex, setStepIndex] = useState(0);

  // Đã khảo sát trước đó thì hiển thị thẳng kết quả đã lưu
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await getSavedProfile();
        if (active && profile) {
          setResult(tasteResultFromProfile(profile));
        }
      } catch {
        // Chưa đọc được DB thì cứ hiện form khảo sát
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const answeredCount = SURVEY_QUESTIONS.filter(
    (question) => answers[question.id] !== undefined,
  ).length;
  const allAnswered = answeredCount === SURVEY_QUESTIONS.length;
  const currentQuestion = SURVEY_QUESTIONS[stepIndex];
  const currentAnswered =
    currentQuestion !== undefined && answers[currentQuestion.id] !== undefined;
  const isLastStep = stepIndex === SURVEY_QUESTIONS.length - 1;

  function handleNext() {
    if (!currentAnswered || isLastStep) return;
    setStepIndex((prev) => prev + 1);
    window.scrollTo({ top: 0 });
  }

  function handleBack() {
    setStepIndex((prev) => Math.max(0, prev - 1));
    window.scrollTo({ top: 0 });
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const tasteResult = await saveTasteSurvey(answers);
      setResult(tasteResult);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSkip() {
    setSubmitting(true);
    setError(null);
    try {
      const tasteResult = await skipTasteSurvey();
      setResult(tasteResult);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  function handleRedo() {
    setAnswers({});
    setResult(null);
    setError(null);
    setStage("intro");
    setStepIndex(0);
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

  return (
    <main className="px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section mx-auto min-h-screen w-full max-w-2xl">
      <header className="flex justify-center">
        <LogoHorizontal className="mb-gutter-lg w-44 sm:w-52" />
      </header>

      {!result && stage === "intro" && (
        <section className="gap-gutter-12 animate-fade-in flex flex-col items-center text-center">
          <MascotXu variant="vui" className="size-24" />
          <Display accent="kiểu nào?">Bạn chi tiêu</Display>
          <Body className="text-pretty">
            Trả lời vài câu để Xu Xinh gợi ý phù hợp với bạn
          </Body>
          <div className="mt-gutter-md gap-gutter-sm flex flex-col items-center sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="primary"
              onClick={() => setStage("questions")}
            >
              Bắt đầu khảo sát
            </Button>
            <Button
              type="button"
              variant="soft"
              onClick={handleSkip}
              disabled={submitting}
            >
              Bỏ qua
            </Button>
          </div>
          <Body>Bỏ qua sẽ dùng mức Cân bằng.</Body>
        </section>
      )}

      {result ? (
        <section className="border-outline-variant bg-surface-container-lowest mt-section gap-gutter-lg p-gutter-lg sm:p-gutter-xl animate-fade-in flex flex-col rounded-2xl border shadow-elevation-2">
          <div className="gap-gutter-xs flex flex-col items-center text-center">
            <Label size="md">Khẩu vị chi tiêu của bạn</Label>
            <Display as="h2">{result.label}</Display>
            <Body className="text-pretty">{result.description}</Body>
          </div>

          {result.score !== null ? (
            <div className="gap-gutter-xs flex flex-col">
              <div className="gap-gutter-sm flex items-center justify-between">
                <Label size="lg" tone="muted">
                  Điểm khẩu vị
                </Label>
                <Label
                  size="lg"
                  tone="default"
                  className="font-medium tabular-nums"
                >
                  {result.score}/{result.maxScore}
                </Label>
              </div>
              <div className="bg-surface-container-low h-2.5 w-full overflow-hidden rounded-full">
                <div
                  className="from-primary-start to-primary-end bg-primary h-full rounded-full bg-linear-to-r transition-all"
                  style={{
                    width: `${Math.round(((result.score - result.minScore) / (result.maxScore - result.minScore)) * 100)}%`,
                  }}
                />
              </div>
              <div className="text-label-md text-on-surface-variant gap-gutter-xs flex justify-between font-medium">
                <span>Tiết kiệm ({result.minScore}–18)</span>
                <span>Cân bằng (19–29)</span>
                <span>Thoải mái (30–{result.maxScore})</span>
              </div>
            </div>
          ) : (
            <Body className="text-center">
              Bạn đã bỏ qua khảo sát nên app dùng khẩu vị mặc định.
            </Body>
          )}

          <dl className="gap-gutter-md grid sm:grid-cols-3">
            <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
              <dt className="text-label-md text-on-surface-variant font-medium">
                Gợi ý tiết kiệm
              </dt>
              <dd className="text-headline-lg text-on-surface font-light tabular-nums">
                {result.savingRatePercent}%
              </dd>
            </div>
            <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
              <dt className="text-label-md text-on-surface-variant font-medium">
                Cảnh báo khi đã dùng
              </dt>
              <dd className="text-headline-lg text-on-surface font-light tabular-nums">
                {result.warningThresholdPercent}% ngân sách
              </dd>
            </div>
            <div className="border-outline-variant bg-surface-container-lowest gap-gutter-xs p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2">
              <dt className="text-label-md text-on-surface-variant font-medium">
                Bài học ưu tiên
              </dt>
              <dd className="text-title-lg text-on-surface font-medium">
                {result.priorityLesson}
              </dd>
            </div>
          </dl>

          <div className="gap-gutter-md flex flex-col">
            <Title as="h3" size="lg">
              3 mức khẩu vị trong Xu Xinh
            </Title>
            <div className="gap-gutter-md grid sm:grid-cols-3">
              {(
                Object.entries(TASTE_PROFILES) as [
                  SpendingType,
                  (typeof TASTE_PROFILES)[SpendingType],
                ][]
              ).map(([type, profile]) => {
                const Icon = TASTE_ICONS[type];
                const isCurrent = result.type === type;
                return (
                  <div
                    key={type}
                    className={cn(
                      "gap-gutter-sm border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col rounded-2xl border shadow-elevation-2",
                      isCurrent && "border-primary ring-primary ring-2",
                    )}
                  >
                    <div className="gap-gutter-sm flex items-center justify-between">
                      <span className="gap-gutter-xs flex items-center">
                        <Icon
                          className="text-primary size-5"
                          aria-hidden="true"
                        />
                        <Title as="h4" size="md">
                          {profile.label}
                        </Title>
                      </span>
                      {isCurrent && (
                        <span className="bg-primary text-on-primary text-label-md px-gutter-sm py-gutter-xs rounded-full font-medium">
                          Của bạn
                        </span>
                      )}
                    </div>
                    <Body>
                      Tiết kiệm {profile.savingRatePercent}% • Cảnh báo{" "}
                      {profile.warningThresholdPercent}% •{" "}
                      {profile.priorityLesson}
                    </Body>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-section gap-gutter-sm flex flex-col items-center sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="primary"
              onClick={() => navigate("/")}
              fullWidth
              className="sm:w-auto"
            >
              Bắt đầu dùng Xu Xinh
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleRedo}
              iconLeft={RotateCcw}
              fullWidth
              className="sm:w-auto"
            >
              Làm lại khảo sát
            </Button>
          </div>
        </section>
      ) : stage === "questions" ? (
        <form
          onSubmit={handleSubmit}
          className="mt-section gap-gutter-lg animate-fade-in flex flex-col"
        >
          <div className="gap-gutter-sm flex items-center justify-between">
            <Label size="lg" tone="muted" className="tabular-nums">
              Câu {stepIndex + 1}/{SURVEY_QUESTIONS.length}
            </Label>
            <Button
              type="button"
              variant="tertiary"
              onClick={handleSkip}
              disabled={submitting}
            >
              Bỏ qua
            </Button>
          </div>
          <div className="gap-gutter-xs flex flex-col">
            <div className="gap-gutter-sm flex items-center justify-between">
              <Label
                size="lg"
                tone="inherit"
                className="text-primary tabular-nums"
              >
                Tiến độ {answeredCount}/{SURVEY_QUESTIONS.length} câu
              </Label>
            </div>
            <div
              className="bg-surface-container-low h-2.5 w-full overflow-hidden rounded-full"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(
                (answeredCount / SURVEY_QUESTIONS.length) * 100,
              )}
              aria-label={`Tiến độ khảo sát ${answeredCount} trên ${SURVEY_QUESTIONS.length} câu`}
            >
              <div
                className="from-primary-start to-primary-end bg-primary h-full rounded-full bg-linear-to-r transition-all"
                style={{
                  width: `${Math.round((answeredCount / SURVEY_QUESTIONS.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {/* Wizard: chỉ hiện câu hỏi của bước hiện tại */}
          {SURVEY_QUESTIONS.filter((_, index) => index === stepIndex).map(
            (question, index) => (
              <fieldset
                key={question.id}
                className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg animate-fade-in flex flex-col rounded-2xl border shadow-elevation-2"
              >
                <legend className="sr-only">
                  Câu {index + 1}: {question.text}
                </legend>
                <Title as="h3" size="lg" className="text-balance">
                  <span className="text-primary">Câu {index + 1}:</span>{" "}
                  {question.text}
                </Title>
                <div
                  role="radiogroup"
                  aria-label={`Câu ${index + 1}: ${question.text}`}
                  className="gap-gutter-sm flex flex-col"
                >
                  {LIKERT_OPTIONS.map((option) => {
                    const selected = answers[question.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [question.id]: option.value,
                          }))
                        }
                        className={cn(
                          "focus-visible:ring-primary gap-gutter-12 px-gutter-md py-gutter-sm flex min-h-[44px] w-full cursor-pointer items-center rounded-xl border text-left transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                          selected
                            ? "border-primary bg-primary-soft text-on-primary-soft font-medium"
                            : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-secondary-container",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "text-label-lg flex size-8 shrink-0 items-center justify-center rounded-full border font-medium tabular-nums",
                            selected
                              ? "border-primary bg-primary text-on-primary"
                              : "border-outline-variant bg-surface-container-low text-on-surface-variant",
                          )}
                        >
                          {option.value}
                        </span>
                        <span className="text-body-lg min-w-0 flex-1">
                          {option.label}
                        </span>
                        {selected && (
                          <CircleCheck
                            className="text-primary size-5 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ),
          )}

          {error && (
            <p
              role="alert"
              className="bg-error-container text-on-error-container text-body-md px-gutter-md py-gutter-sm rounded-lg font-normal"
            >
              {error}
            </p>
          )}

          <div className="border-outline-variant gap-gutter-sm pt-gutter-md flex flex-col border-t sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="secondary"
              onClick={handleBack}
              disabled={stepIndex === 0 || submitting}
              iconLeft={ArrowLeft}
              fullWidth
              className="sm:w-auto"
            >
              Quay lại
            </Button>
            {isLastStep ? (
              <Button
                type="submit"
                variant="primary"
                disabled={!allAnswered || submitting}
                fullWidth
                className="sm:w-auto sm:flex-1"
              >
                Xem kết quả
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                onClick={handleNext}
                disabled={!currentAnswered || submitting}
                fullWidth
                className="sm:w-auto sm:flex-1"
              >
                Tiếp tục
              </Button>
            )}
          </div>
        </form>
      ) : null}
    </main>
  );
}
