import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { LESSONS } from "../data/lessons.ts";
import {
  getKey,
  getKeySession,
  subscribeToKeyChanges,
} from "../services/apiKey.ts";
import { getBudgetWithExpenses } from "../services/budgetStorage.ts";
import { getCompletedLessonIds } from "../services/lessonProgressStorage.ts";
import { getSavedProfile } from "../services/tasteService.ts";
import {
  recommendLessons,
  priorityLessonForTaste,
} from "../services/lessonService.ts";
import {
  applyLessonPicks,
  getLessonPicks,
  lessonContext,
  lessonRequest,
  type LessonPick,
} from "../services/lessonAi.ts";
import { currentMonth } from "../utils/format.ts";

type Request = ReturnType<typeof lessonRequest>;
type Session = NonNullable<ReturnType<typeof getKeySession>>;

// Dùng lại gợi ý khi đi từ kết quả khảo sát sang Bài học. Không lưu ra trình duyệt.
const recent = new WeakMap<
  Session,
  { prompt: string; picks: LessonPick[]; expires: number }
>();

async function loadPicks(
  session: Session,
  request: Request,
  signal: AbortSignal,
  cacheOnly: boolean,
) {
  const cached = recent.get(session);
  if (cached?.prompt === request.prompt && cached.expires > Date.now())
    return cached.picks;
  // Khi đọc và làm bài chỉ hiện gợi ý đã có, không gửi yêu cầu Gemini mới.
  if (cacheOnly) return undefined;
  if (session !== getKeySession()) return null;
  const picks = await getLessonPicks(request, { apiKey: getKey(), signal });
  if (picks && !signal.aborted && session === getKeySession()) {
    recent.set(session, {
      prompt: request.prompt,
      picks,
      expires: Date.now() + 5 * 60_000,
    });
  }
  return picks;
}

export function useLessonRecommendations({ cacheOnly = false } = {}) {
  const month = currentMonth();
  const session = useSyncExternalStore(subscribeToKeyChanges, getKeySession);
  const enabled = session !== null;
  const profile = useLiveQuery(getSavedProfile);
  const data = useLiveQuery(
    () => getBudgetWithExpenses(month, { includeWithoutBudget: enabled }),
    [month, enabled],
  );
  const completedIds = useLiveQuery(getCompletedLessonIds);
  const completedSet = useMemo(
    () => new Set(completedIds ?? []),
    [completedIds],
  );

  const context = useMemo(
    () =>
      profile && data
        ? lessonContext(profile, month, data.budget, data.expenses)
        : null,
    [profile, data, month],
  );
  const ready = Boolean(profile && context && completedIds);
  const local = useMemo(
    () =>
      ready && profile && context
        ? recommendLessons(LESSONS, {
            tasteType: profile.type,
            overBudgetCategories: context.overBudgetCategories,
            completedLessonIds: completedSet,
          })
        : [],
    [ready, profile, context, completedSet],
  );

  const request = useMemo(
    () =>
      ready && context && enabled
        ? lessonRequest(context, LESSONS, completedSet)
        : null,
    [ready, context, enabled, completedSet],
  );
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    session: Session;
    request: Request;
    attempt: number;
    picks: LessonPick[] | null;
  } | null>(null);

  useEffect(() => {
    if (!session || !request) return;
    const controller = new AbortController();
    // Chờ dữ liệu ổn định khi thay đổi nhiều khoản chi hoặc chuyển trang nhanh.
    const timer = setTimeout(() => {
      void loadPicks(session, request, controller.signal, cacheOnly).then(
        (picks) => {
          if (picks === undefined) return;
          if (!controller.signal.aborted && session === getKeySession()) {
            setResponse({ session, request, attempt, picks });
          }
        },
      );
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [session, request, attempt, cacheOnly]);

  const current =
    response &&
    response.session === session &&
    response.request === request &&
    response.attempt === attempt
      ? response
      : null;
  const recommendations = applyLessonPicks(local, current?.picks ?? null);
  const priority = profile
    ? priorityLessonForTaste(LESSONS, profile.type)
    : null;
  const featured = recommendations[0]?.ai
    ? recommendations[0]
    : priority
      ? local.find((item) => item.lesson.id === priority.id)
      : local.find(
          (item) => profile && item.lesson.tasteTags.includes(profile.type),
        );

  return {
    ready,
    recommendations,
    featured,
    completedSet,
    pending: Boolean(!cacheOnly && session && request && !current),
    failed: current?.picks === null,
    retry: () => setAttempt((value) => value + 1),
  };
}
