import type { SubmitEvent } from "react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import {
  LIKERT_OPTIONS,
  SURVEY_QUESTIONS,
  type TasteAnswers,
} from "../../services/tasteService.ts";
import { Button } from "../ui/Button.tsx";
import { Label, Title } from "../ui/Typography.tsx";
import { cn } from "../ui/cn.ts";

interface TasteQuestionWizardProps {
  answers: TasteAnswers;
  stepIndex: number;
  answeredCount: number;
  allAnswered: boolean;
  currentAnswered: boolean;
  isLastStep: boolean;
  submitting: boolean;
  error: string | null;
  onSelectAnswer: (questionId: string, value: number) => void;
  onSkip: () => void;
  onBack: () => void;
  onNext: () => void;
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function TasteQuestionWizard({
  answers,
  stepIndex,
  answeredCount,
  allAnswered,
  currentAnswered,
  isLastStep,
  submitting,
  error,
  onSelectAnswer,
  onSkip,
  onBack,
  onNext,
  onSubmit,
}: TasteQuestionWizardProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="mt-section gap-gutter-lg animate-fade-in flex flex-col"
    >
      <div className="gap-gutter-sm flex items-center justify-between">
        <Label size="lg" tone="muted" className="tabular-nums">
          Câu {stepIndex + 1}/{SURVEY_QUESTIONS.length}
        </Label>
        <Button
          type="button"
          variant="tertiary"
          onClick={onSkip}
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
                    onClick={() => onSelectAnswer(question.id, option.value)}
                    className={cn(
                      "focus-visible:ring-primary gap-gutter-12 px-gutter-md py-gutter-sm flex min-h-11 w-full cursor-pointer items-center rounded-xl border text-left transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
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
          onClick={onBack}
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
            onClick={onNext}
            disabled={!currentAnswered || submitting}
            fullWidth
            className="sm:w-auto sm:flex-1"
          >
            Tiếp tục
          </Button>
        )}
      </div>
    </form>
  );
}
