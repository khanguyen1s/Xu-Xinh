import { useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import {
  CHOICES,
  hasAnswer,
  type QuizQuestion,
} from "../services/lessonQuiz.ts";
import { Button } from "./ui/index.ts";
import { QuizResults } from "./LessonQuizResults.tsx";

// Mỗi lần làm bài chỉ dùng trạng thái của màn hình đang mở.
export function LessonQuiz({
  questions,
}: {
  questions: readonly QuizQuestion[];
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const question = questions[step];
  const answer = answers[step] ?? "";
  const last = step === questions.length - 1;
  const title = `Câu ${step + 1}/${questions.length}`;

  function select(value: string) {
    const next = [...answers];
    next[step] = value;
    setAnswers(next);
  }

  function goTo(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: "start" });
    });
  }

  if (!questions.length) return null;
  return (
    <div
      ref={panel}
      role="region"
      aria-label={question ? title : "Kết quả kiểm tra"}
      tabIndex={-1}
      className="border-outline-variant bg-surface-container-lowest gap-gutter-md shadow-elevation-1 p-gutter-md sm:p-gutter-lg flex scroll-mt-24 flex-col rounded-2xl border outline-none"
    >
      {question ? (
        <>
          <div className="gap-gutter-12 flex flex-col">
            <div className="gap-gutter-sm flex items-center justify-between">
              <span className="text-primary font-semibold tabular-nums">
                {title}
              </span>
              <span className="bg-primary-soft text-on-primary-soft text-body-md px-gutter-12 py-gutter-xs rounded-full font-medium">
                Trắc nghiệm
              </span>
            </div>
            <div aria-hidden="true" className="gap-gutter-sm flex">
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-surface-container"}`}
                />
              ))}
            </div>
          </div>
          <fieldset key={step} className="min-w-0 space-y-2">
            <legend className="text-body-lg mb-gutter-12 w-full leading-relaxed font-medium">
              {question.prompt}
            </legend>
            {CHOICES.map((letter) => (
              <label
                key={letter}
                className={`has-focus-visible:ring-primary gap-gutter-12 p-gutter-12 flex cursor-pointer items-start rounded-xl border has-focus-visible:ring-2 ${answer === letter ? "border-primary bg-primary-soft text-on-primary-soft" : "border-outline-variant hover:bg-surface-container-low"}`}
              >
                <input
                  type="radio"
                  name="lesson-choice"
                  className="sr-only"
                  checked={answer === letter}
                  onChange={() => select(letter)}
                />
                <span
                  className={`text-body-md inline-flex size-7 shrink-0 items-center justify-center rounded-full font-semibold ${answer === letter ? "bg-primary text-on-primary" : "bg-surface-container"}`}
                >
                  {letter}
                </span>
                <span className="min-w-0 leading-7">
                  {question.options[letter]}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
            {step > 0 && (
              <Button
                variant="tertiary"
                iconLeft={ArrowLeft}
                onClick={() => goTo(step - 1)}
              >
                Câu trước
              </Button>
            )}
            <Button
              className="ml-auto"
              disabled={!hasAnswer(answer)}
              showArrow={!last}
              onClick={() => goTo(step + 1)}
            >
              {last ? "Nộp bài" : "Câu tiếp"}
            </Button>
          </div>
          <p className="text-on-surface-variant text-body-md">
            Kiểm tra trên thiết bị, không dùng AI. Câu trả lời sẽ mất khi bạn
            rời bài.
          </p>
        </>
      ) : (
        <QuizResults
          questions={questions}
          answers={answers}
          onReset={() => {
            setAnswers([]);
            goTo(0);
          }}
        />
      )}
    </div>
  );
}
