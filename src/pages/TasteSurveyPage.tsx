import { useEffect, useState, type FormEvent } from "react";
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

export default function TasteSurveyPage() {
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
      <main className="mx-auto w-full max-w-xl px-4 py-10">
        <p className="text-gray-600">Đang tải...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-xl px-4 py-6 sm:py-10">
      <LogoHorizontal className="mb-6 w-52" />
      <h1 className="text-2xl font-bold sm:text-3xl">
        Khảo sát khẩu vị chi tiêu
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Trả lời {SURVEY_QUESTIONS.length} câu hỏi theo thang 1 (Không bao giờ)
        đến 5 (Luôn luôn) để Xu Xinh gợi ý mức tiết kiệm, ngưỡng cảnh báo và bài
        học phù hợp với thói quen chi tiêu của bạn.
      </p>

      {result ? (
        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-center text-sm text-gray-500">
            Khẩu vị chi tiêu của bạn
          </p>
          <h2 className="mt-1 text-center text-3xl font-bold text-emerald-700">
            {result.label}
          </h2>

          {result.score !== null ? (
            <div className="mt-5">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>Điểm khẩu vị</span>
                <span className="font-semibold">
                  {result.score}/{result.maxScore}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full bg-emerald-500"
                  style={{
                    width: `${Math.round(((result.score - result.minScore) / (result.maxScore - result.minScore)) * 100)}%`,
                  }}
                />
              </div>
              <div className="mt-1 flex justify-between text-xs text-gray-400">
                <span>Tiết kiệm ({result.minScore}–18)</span>
                <span>Cân bằng (19–29)</span>
                <span>Thoải mái (30–{result.maxScore})</span>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-center text-sm text-gray-500">
              Bạn đã bỏ qua khảo sát nên app dùng khẩu vị mặc định.
            </p>
          )}

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-gray-50 p-4">
              <dt className="text-sm text-gray-500">Gợi ý tiết kiệm</dt>
              <dd className="mt-1 text-xl font-bold">
                {result.savingRatePercent}%
              </dd>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <dt className="text-sm text-gray-500">Cảnh báo khi đã dùng</dt>
              <dd className="mt-1 text-xl font-bold">
                {result.warningThresholdPercent}% ngân sách
              </dd>
            </div>
            <div className="rounded-xl bg-gray-50 p-4">
              <dt className="text-sm text-gray-500">Bài học ưu tiên</dt>
              <dd className="mt-1 font-semibold">{result.priorityLesson}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleRedo}
            className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 sm:w-auto"
          >
            Làm lại khảo sát
          </button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>Tiến độ</span>
              <span className="font-semibold">
                {answeredCount}/{SURVEY_QUESTIONS.length} câu
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full bg-emerald-500 transition-all"
                style={{
                  width: `${Math.round((answeredCount / SURVEY_QUESTIONS.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          {SURVEY_QUESTIONS.map((question, index) => (
            <fieldset
              key={question.id}
              className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <legend className="px-1 font-semibold">
                Câu {index + 1}: {question.text}
              </legend>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {LIKERT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-gray-200 p-2 text-center has-checked:border-emerald-500 has-checked:bg-emerald-50"
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.value}
                      checked={answers[question.id] === option.value}
                      onChange={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: option.value,
                        }))
                      }
                      className="accent-emerald-600"
                    />
                    <span className="text-base leading-none font-bold">
                      {option.value}
                    </span>
                    <span className="text-[11px] leading-tight text-gray-600">
                      {option.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={!allAnswered || submitting}
              className="rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Xem kết quả
            </button>
            <button
              type="button"
              onClick={handleSkip}
              disabled={submitting}
              className="rounded-xl border border-gray-300 bg-white px-4 py-3 font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Bỏ qua khảo sát
            </button>
          </div>
          <p className="text-sm text-gray-500">
            Bỏ qua khảo sát sẽ được mặc định khẩu vị Cân bằng.
          </p>
        </form>
      )}
    </main>
  );
}
