import { RotateCcw } from "lucide-react";
import {
  scoreQuiz,
  type Choice,
  type QuizQuestion,
} from "../services/lessonQuiz.ts";
import { Button } from "./ui/index.ts";

export function QuizResults({
  questions,
  answers,
  onReset,
}: {
  questions: readonly QuizQuestion[];
  answers: readonly string[];
  onReset: () => void;
}) {
  const { correct, total } = scoreQuiz(questions, answers);
  return (
    <>
      <div
        className="bg-primary-soft text-on-primary-soft gap-gutter-sm shadow-elevation-1 p-gutter-md flex flex-col rounded-2xl"
        role="status"
      >
        <h4 className="text-title-lg font-semibold">
          Đúng {correct}/{total} câu trắc nghiệm
        </h4>
      </div>
      <ol className="divide-outline-variant divide-y">
        {questions.map((question, index) => {
          const answer = answers[index]!;
          const right = question.correct === answer;
          return (
            <li
              key={index}
              className="gap-gutter-12 py-gutter-md flex flex-col first:pt-0 last:pb-0"
            >
              <h5 className="leading-relaxed font-medium">
                Câu {index + 1}. {question.prompt}
              </h5>
              <p
                className={
                  right ? "text-success font-medium" : "text-error font-medium"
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
              <div className="text-on-surface-variant leading-relaxed">
                <p className="text-on-surface mb-gutter-xs font-medium">
                  Giải thích
                </p>
                <p className="whitespace-pre-line">{question.explanation}</p>
              </div>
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
