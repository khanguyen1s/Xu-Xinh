export const CHOICES = ["A", "B", "C", "D"] as const;
export type Choice = (typeof CHOICES)[number];
export type QuizQuestion = {
  prompt: string;
  explanation: string;
  kind: "choice";
  options: Record<Choice, string>;
  correct: Choice;
};

export function hasAnswer(answer: string | undefined) {
  return CHOICES.some((letter) => letter === answer);
}

export function scoreQuiz(
  questions: readonly QuizQuestion[],
  answers: readonly string[],
) {
  const correct = questions.filter((q, i) => q.correct === answers[i]).length;
  return { correct, total: questions.length };
}
