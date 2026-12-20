import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Compass, RotateCcw } from "lucide-react";
import {
  LIKERT_OPTIONS,
  SURVEY_QUESTIONS,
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

export default function TasteSurveyPage() {
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<TasteAnswers>({});
  const [result, setResult] = useState<TasteResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      {!result && (
        <section className="gap-gutter-sm flex flex-col items-center text-center">
          <div
            className="bg-primary-soft text-on-primary-soft mb-gutter-xs flex size-16 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <Compass className="size-8" />
          </div>
          <Display accent="kiểu nào?">Bạn chi tiêu</Display>
          <Body className="text-pretty">
            Trả lời {SURVEY_QUESTIONS.length} câu hỏi theo thang 1 (Không bao
            giờ) đến 5 (Luôn luôn) để Xu Xinh gợi ý mức tiết kiệm, ngưỡng cảnh
            báo và bài học phù hợp với thói quen chi tiêu của bạn.
          </Body>
        </section>
      )}

      {result ? (
        <section className="border-outline-variant bg-surface-container-lowest mt-section gap-gutter-lg p-gutter-lg sm:p-gutter-xl flex flex-col rounded-2xl border shadow-sm">
          <div className="gap-gutter-xs flex flex-col items-center text-center">
            <Label size="md">Khẩu vị chi tiêu của bạn</Label>
            <Display as="h2">{result.label}</Display>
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
            <div className="bg-surface-container-low gap-gutter-xs p-gutter-md flex flex-col rounded-xl">
              <dt className="text-label-md text-on-surface-variant font-medium">
                Bài học ưu tiên
              </dt>
              <dd className="text-title-lg text-on-surface font-medium">
                {result.priorityLesson}
              </dd>
            </div>
          </dl>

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
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-section gap-gutter-lg flex flex-col"
        >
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

          {SURVEY_QUESTIONS.map((question, index) => (
            <fieldset
              key={question.id}
              className="border-outline-variant bg-surface-container-lowest gap-gutter-md p-gutter-lg flex flex-col rounded-2xl border shadow-sm"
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
                className="gap-gutter-xs sm:gap-gutter-sm grid grid-cols-5"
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
          ))}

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
              type="submit"
              variant="primary"
              disabled={!allAnswered || submitting}
              fullWidth
              className="sm:w-auto sm:flex-1"
            >
              Xem kết quả
            </Button>
            <Button
              type="button"
              variant="soft"
              onClick={handleSkip}
              disabled={submitting}
              fullWidth
              className="sm:w-auto"
            >
              Bỏ qua
            </Button>
          </div>
          <Body className="text-center sm:text-left">
            Bỏ qua sẽ dùng mức Cân bằng.
          </Body>
        </form>
      )}
    </main>
  );
}
