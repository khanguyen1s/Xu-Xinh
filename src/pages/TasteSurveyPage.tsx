import { lazy, Suspense, useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Compass, RotateCcw } from "lucide-react";
import { hasKey } from "../services/apiKey.ts";
import { GeminiKeyDialog } from "../components/GeminiKeyDialog.tsx";
import { TasteOptions } from "../components/TasteOptions.tsx";
import { TASTE_ICONS } from "../components/ui/tasteIcons.ts";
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
import { Body, Display, Label, Title } from "../components/ui/Typography.tsx";
import { cn } from "../components/ui/cn.ts";
import type { SpendingType } from "../utils/db.ts";

const SurveyLessonSuggestion = lazy(
  () => import("../components/SurveyLessonSuggestion.tsx"),
);

export default function TasteSurveyPage() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<TasteAnswers>({});
  const [result, setResult] = useState<TasteResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<"intro" | "questions">("intro");
  // Giữ lại bước khảo sát và câu trả lời khi mở rồi quay lại từ màn tự chọn.
  const [choosingTaste, setChoosingTaste] = useState(false);
  const [showGeminiDialog, setShowGeminiDialog] = useState(false);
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
    if (submitting || !isLastStep || !allAnswered) return;
    setSubmitting(true);
    setError(null);
    try {
      const tasteResult = await saveTasteSurvey(answers);
      setResult(tasteResult);
      setShowGeminiDialog(!hasKey());
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSkip() {
    setError(null);
    setChoosingTaste(true);
    window.scrollTo({ top: 0 });
  }

  function enterApp() {
    void navigate("/", { replace: true });
  }

  async function chooseTaste(type: SpendingType) {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await skipTasteSurvey(type);
      if (hasKey()) enterApp();
      else setShowGeminiDialog(true);
    } catch {
      setError("Không lưu được khẩu vị. Vui lòng thử lại.");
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
      <main className="px-gutter-md sm:px-gutter-lg py-section mx-auto flex min-h-screen w-full max-w-2xl items-center justify-center">
        <Body>Đang tải...</Body>
      </main>
    );
  }

  return (
    <main className="px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section mx-auto min-h-screen w-full max-w-2xl">
      <header className="flex justify-center">
        <LogoHorizontal className="mb-gutter-lg w-44 sm:w-52" />
      </header>

      {choosingTaste && (
        <section
          aria-labelledby="choose-taste"
          className="mx-auto flex max-w-xl flex-col gap-5"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <Display id="choose-taste" accent="chi tiêu">
              Chọn khẩu vị
            </Display>
            <Body>
              Chọn mức phù hợp với bạn. Bạn có thể đổi lại trong Cài đặt.
            </Body>
          </div>
          <TasteOptions
            onChoose={chooseTaste}
            disabled={submitting || showGeminiDialog}
          />
          {error && (
            <Body role="alert" tone="error">
              {error}
            </Body>
          )}
          <Button
            variant="secondary"
            className="self-center"
            iconLeft={ArrowLeft}
            disabled={submitting || showGeminiDialog}
            onClick={() => {
              setChoosingTaste(false);
              setError(null);
            }}
          >
            Quay lại
          </Button>
        </section>
      )}

      {!result && !choosingTaste && stage === "intro" && (
        <section className="gap-gutter-sm flex flex-col items-center text-center">
          <div
            className="bg-primary-soft text-on-primary-soft mb-gutter-xs flex size-16 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <Compass className="size-8" />
          </div>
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
          <Body>Bỏ qua khảo sát để tự chọn khẩu vị chi tiêu.</Body>
        </section>
      )}

      {result ? (
        <section className="border-outline-variant bg-surface-container-lowest mt-section gap-gutter-lg p-gutter-lg sm:p-gutter-xl flex flex-col rounded-2xl border shadow-sm">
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
              Bạn có thể đổi khẩu vị bất cứ lúc nào trong Cài đặt.
            </Body>
          )}

          <dl className="gap-gutter-md grid sm:grid-cols-2">
            <div className="bg-surface-container-low gap-gutter-xs p-gutter-md flex flex-col rounded-xl">
              <dt className="text-label-md text-on-surface-variant font-medium">
                Gợi ý tiết kiệm
              </dt>
              <dd className="text-headline-lg text-on-surface font-light tabular-nums">
                {result.savingRatePercent}%
              </dd>
            </div>
            <div className="bg-surface-container-low gap-gutter-xs p-gutter-md flex flex-col rounded-xl">
              <dt className="text-label-md text-on-surface-variant font-medium">
                Cảnh báo khi đã dùng
              </dt>
              <dd className="text-headline-lg text-on-surface font-light tabular-nums">
                {result.warningThresholdPercent}% ngân sách
              </dd>
            </div>
          </dl>

          {!showGeminiDialog && (
            <Suspense fallback={<Body>Đang tải bài học ưu tiên…</Body>}>
              <SurveyLessonSuggestion fallbackTitle={result.priorityLesson} />
            </Suspense>
          )}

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
                      "gap-gutter-sm border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col rounded-2xl border shadow-sm",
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
      ) : !choosingTaste && stage === "questions" ? (
        <form
          onSubmit={handleSubmit}
          className="mt-section gap-gutter-lg flex flex-col"
        >
          <div className="gap-gutter-sm flex items-center justify-between">
            <Label size="lg" tone="muted">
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

          {currentQuestion && (
            <fieldset
              key={currentQuestion.id}
              className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
            >
              <legend className="sr-only">
                Câu {stepIndex + 1}: {currentQuestion.text}
              </legend>
              <Title as="h3" size="lg" className="text-balance">
                <span className="text-primary">Câu {stepIndex + 1}:</span>{" "}
                {currentQuestion.text}
              </Title>
              <div
                role="radiogroup"
                aria-label={`Câu ${stepIndex + 1}: ${currentQuestion.text}`}
                className="gap-gutter-xs sm:gap-gutter-sm grid grid-cols-5"
              >
                {LIKERT_OPTIONS.map((option) => {
                  const selected = answers[currentQuestion.id] === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQuestion.id]: option.value,
                        }))
                      }
                      className={cn(
                        "focus-visible:ring-primary gap-gutter-xs p-gutter-xs sm:p-gutter-sm flex min-h-[44px] cursor-pointer flex-col items-center justify-center rounded-xl border text-center transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                        selected
                          ? "border-primary bg-primary-soft text-on-primary-soft font-medium shadow-sm"
                          : "border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-secondary-container",
                      )}
                    >
                      <span className="text-title-md leading-none font-medium tabular-nums">
                        {option.value}
                      </span>
                      <span className="text-label-md leading-tight">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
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

      {showGeminiDialog && (
        <GeminiKeyDialog
          onContinue={
            choosingTaste ? enterApp : () => setShowGeminiDialog(false)
          }
        />
      )}
    </main>
  );
}
