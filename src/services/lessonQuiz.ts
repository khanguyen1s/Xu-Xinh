export const CHOICES = ["A", "B", "C", "D"] as const;
export type Choice = (typeof CHOICES)[number];
export type QuizQuestion = {
  prompt: string;
  explanation: string;
} & (
  | { kind: "choice"; options: Record<Choice, string>; correct: Choice }
  | { kind: "written" }
);

export function hasAnswer(question: QuizQuestion, answer: string | undefined) {
  if (!answer) return false;
  return question.kind === "choice"
    ? CHOICES.some((letter) => letter === answer)
    : answer.trim().length > 0;
}

// Chỉ tính điểm các câu có đáp án trắc nghiệm trong tài liệu.
export function scoreQuiz(
  questions: readonly QuizQuestion[],
  answers: readonly string[],
) {
  let correct = 0;
  let total = 0;
  questions.forEach((question, index) => {
    if (question.kind === "choice") {
      total++;
      if (answers[index] === question.correct) correct++;
    }
  });
  return { correct, total, written: questions.length - total };
}
