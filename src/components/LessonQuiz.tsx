import { useRef, useState } from "react";
import { ArrowLeft, CircleCheck, RotateCcw } from "lucide-react";
import {
  CHOICES,
  hasAnswer,
  scoreQuiz,
  type Choice,
  type QuizQuestion,
} from "../services/lessonQuiz.ts";
import { Button } from "./ui/index.ts";

type Review = "Đã hiểu" | "Cần ôn lại";

function QuizResults({
  questions,
  answers,
  onReset,
}: {
  questions: readonly QuizQuestion[];
  answers: readonly string[];
  onReset: () => void;
}) {
  const { correct, total, written } = scoreQuiz(questions, answers);
  const [reviews, setReviews] = useState<Record<number, Review>>({});
  const reviewed = Object.values(reviews);
  const revisit = reviewed.filter((status) => status === "Cần ôn lại").length;

  return (
    <>
      <div
        className="bg-primary-soft text-on-primary-soft flex flex-col gap-1 rounded-xl p-4"
        role="status"
      >
        <h4 className="text-title-lg font-semibold">
          {total > 0
            ? `Đúng ${correct}/${total} câu trắc nghiệm`
            : "Đối chiếu câu trả lời"}
        </h4>
        {written > 0 && (
          <p className="text-sm">
            Đã tự đánh giá {reviewed.length}/{written} câu tự luận
            {revisit > 0 && ` · Cần ôn lại ${revisit} câu`}
          </p>
        )}
      </div>
      <ol className="divide-outline-variant divide-y">
        {questions.map((question, index) => {
          const answer = answers[index]!;
          const right =
            question.kind === "choice" && question.correct === answer;
          return (
            <li
              key={index}
              className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0"
            >
              <h5 className="font-medium leading-relaxed">
                Câu {index + 1}. {question.prompt}
              </h5>
              {question.kind === "choice" ? (
                <>
                  <p
                    className={
                      right
                        ? "text-success font-medium"
                        : "text-error font-medium"
                    }
                  >
                    {right ? "Đúng" : "Chưa đúng"} · Bạn chọn {answer}.{" "}
                    {question.options[answer as Choice]}
                  </p>
                  {!right && (
                    <p className="text-success font-medium">
                      Đáp án đúng {question.correct}.{" "}
                      {question.options[question.correct]}
                    </p>
                  )}
                </>
              ) : (
                <div className="bg-surface-container-low rounded-xl p-3">
                  <p className="text-on-surface-variant mb-1 text-sm font-medium">
                    Câu trả lời của bạn
                  </p>
                  <p className="whitespace-pre-wrap">{answer}</p>
                </div>
              )}
              <div className="text-on-surface-variant leading-relaxed">
                <p className="text-on-surface mb-1 font-medium">
                  {question.kind === "choice" ? "Giải thích" : "Gợi ý trả lời"}
                </p>
                <p className="whitespace-pre-line">{question.explanation}</p>
              </div>
              {question.kind === "written" && (
                <div
                  role="group"
                  aria-label={`Tự đánh giá câu ${index + 1}`}
                  className="flex flex-wrap gap-2"
                >
                  {(["Đã hiểu", "Cần ôn lại"] as const).map((status) => {
                    const active = reviews[index] === status;
                    return (
                      <Button
                        key={status}
                        variant={active ? "soft" : "secondary"}
                        iconLeft={active ? CircleCheck : undefined}
                        aria-pressed={active}
                        onClick={() =>
                          setReviews({ ...reviews, [index]: status })
                        }
                      >
                        {status}
                      </Button>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Button
        variant="secondary"
        iconLeft={RotateCcw}
        className="self-start"
        onClick={onReset}
      >
        Làm lại
      </Button>
    </>
  );
}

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
      className="border-outline-variant bg-surface-container-lowest flex scroll-mt-24 flex-col gap-4 rounded-2xl border p-4 outline-none sm:p-6"
    >
      {question ? (
        <>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-primary font-semibold tabular-nums">
                {title}
              </span>
              <span className="bg-primary-soft text-on-primary-soft rounded-full px-3 py-1 text-sm font-medium">
                {question.kind === "choice" ? "Trắc nghiệm" : "Tự luận"}
              </span>
            </div>
            <div aria-hidden="true" className="flex gap-1.5">
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-surface-container"}`}
                />
              ))}
            </div>
          </div>
          {question.kind === "choice" ? (
            <fieldset key={step} className="min-w-0 space-y-2">
              <legend className="mb-3 w-full text-base leading-relaxed font-medium">
                {question.prompt}
              </legend>
              {CHOICES.map((letter) => (
                <label
                  key={letter}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 has-focus-visible:ring-2 has-focus-visible:ring-primary ${answer === letter ? "border-primary bg-primary-soft text-on-primary-soft" : "border-outline-variant hover:bg-surface-container-low"}`}
                >
                  <input
                    type="radio"
                    name="lesson-choice"
                    className="sr-only"
                    checked={answer === letter}
                    onChange={() => select(letter)}
                  />
                  <span
                    className={`inline-flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${answer === letter ? "bg-primary text-on-primary" : "bg-surface-container"}`}
                  >
                    {letter}
                  </span>
                  <span className="min-w-0 leading-7">
                    {question.options[letter]}
                  </span>
                </label>
              ))}
            </fieldset>
          ) : (
            <label key={step} className="flex flex-col gap-3">
              <span className="text-base leading-relaxed font-medium">
                {question.prompt}
              </span>
              <textarea
                rows={4}
                autoComplete="off"
                spellCheck={false}
                className="bg-surface-container-lowest border-outline-variant focus:border-primary focus:ring-primary w-full resize-y rounded-xl border p-3 focus:ring-1 focus:outline-none"
                placeholder="Viết câu trả lời của bạn…"
                value={answer}
                onChange={(event) => select(event.target.value)}
              />
              <span className="text-on-surface-variant text-sm">
                Sau khi nộp, bạn tự đối chiếu với gợi ý trong bài.
              </span>
            </label>
          )}
          <div className="flex flex-wrap items-center justify-between gap-2">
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
              disabled={!hasAnswer(question, answer)}
              showArrow={!last}
              onClick={() => goTo(step + 1)}
            >
              {last ? "Nộp bài" : "Câu tiếp"}
            </Button>
          </div>
          <p className="text-on-surface-variant text-sm">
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
