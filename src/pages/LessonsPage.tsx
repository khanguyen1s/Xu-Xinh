import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useSearchParams } from "react-router";
import { Headphones, School, Sparkles } from "lucide-react";
import { LessonDetail } from "../components/lessons/LessonDetail.tsx";
import { ReasonList } from "../components/lessons/ReasonList.tsx";
import {
  TOPIC_ICONS,
  filterLessonRecommendations,
  lessonTopic,
  uniqueLessonTopics,
} from "../components/lessons/lessonHelpers.ts";
import {
  Body,
  Button,
  Display,
  InputField,
  Label,
  LessonCard,
  MascotXu,
  ReferenceRow,
  Title,
  cn,
  type ReferenceRowProps,
} from "../components/ui/index.ts";
import { LESSONS } from "../data/lessons.ts";
import { categoryBudgetStatus } from "../services/budgetService.ts";
import { getBudget } from "../services/budgetStorage.ts";
import {
  getCompletedLessonIds,
  markLessonCompleted,
  unmarkLessonCompleted,
} from "../services/lessonProgressStorage.ts";
import {
  priorityLessonForTaste,
  recommendLessons,
  type LessonRecommendation,
} from "../services/lessonService.ts";
import {
  DEFAULT_TASTE_TYPE,
  getSavedProfile,
  TASTE_PROFILES,
} from "../services/tasteService.ts";
import { db, type Category, type SpendingType } from "../utils/db.ts";
import { currentMonth } from "../utils/format.ts";

// Trang danh sách chưa có dữ liệu tài liệu tham khảo riêng trong mã nguồn.
// Khi có nguồn thật, thêm vào đây để render bằng ReferenceRow; mảng rỗng thật
// mới hiện thông báo "Chưa có tài liệu nào".
const LESSON_REFERENCES: readonly ReferenceRowProps[] = [];

const PILL_BASE =
  "text-label-lg focus-visible:ring-primary inline-flex min-h-11 items-center justify-center rounded-full border px-gutter-md font-medium transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none";
const PILL_SELECTED = "border-primary/30 bg-primary-soft text-on-primary-soft";
const PILL_UNSELECTED =
  "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low";

interface LessonEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

function LessonEmptyState({
  title,
  description,
  action,
}: LessonEmptyStateProps) {
  return (
    <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col items-center rounded-2xl border text-center">
      <MascotXu variant="ngu" className="size-24 sm:size-28" />
      <div className="gap-gutter-xs flex flex-col items-center">
        <Title as="h2" size="lg">
          {title}
        </Title>
        <Body className="text-center">{description}</Body>
      </div>
      {action}
    </div>
  );
}

export default function LessonsPage() {
  const [month] = useState<string>(() => currentMonth());
  const [tasteType, setTasteType] = useState<SpendingType>(DEFAULT_TASTE_TYPE);
  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const selectedLessonId = params.get("bai");
  const [busyLessonId, setBusyLessonId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Đọc khẩu vị đã lưu một lần lúc mở trang; chưa khảo sát thì dùng Cân bằng.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const profile = await getSavedProfile();
        if (active && profile) {
          setTasteType(profile.type);
        }
      } catch {
        // Không đọc được hồ sơ thì giữ khẩu vị mặc định
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Ngân sách + chi tiêu tháng này và tiến độ học bài. useLiveQuery tự cập
  // nhật khi bảng lessonProgress đổi sau thao tác đánh dấu đã học.
  const data = useLiveQuery(async () => {
    const [budget, expenses, completedIds] = await Promise.all([
      getBudget(month),
      db.expenses.toArray(),
      getCompletedLessonIds(),
    ]);
    return { budget, expenses, completedIds };
  }, [month]);

  const overBudgetCategories = useMemo<Category[]>(() => {
    if (data === undefined) return [];
    const { budget, expenses } = data;
    if (budget === null) return [];
    return categoryBudgetStatus(expenses, budget, tasteType, "alerts")
      .filter(
        (item) =>
          item.status.status === "warning" || item.status.status === "exceeded",
      )
      .map((item) => item.category);
  }, [data, tasteType]);

  const completedIds = data?.completedIds;
  const completedSet = useMemo(
    () => new Set<string>(completedIds ?? []),
    [completedIds],
  );

  const recommendations = useMemo<LessonRecommendation[]>(() => {
    if (completedIds === undefined) return [];
    return recommendLessons(LESSONS, {
      tasteType,
      overBudgetCategories,
      completedLessonIds: completedIds,
    });
  }, [tasteType, overBudgetCategories, completedIds]);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery !== "";
  const topics = useMemo(() => uniqueLessonTopics(LESSONS), []);

  // Giữ nguyên thứ tự gợi ý; lọc kết hợp tìm kiếm hiện tại và chủ đề đang chọn.
  const visibleRecommendations = useMemo<LessonRecommendation[]>(
    () =>
      filterLessonRecommendations(
        recommendations,
        LESSONS,
        query,
        selectedTopic,
      ),
    [recommendations, query, selectedTopic],
  );

  const priorityLesson =
    priorityLessonForTaste(LESSONS, tasteType) ??
    recommendations.find((item) => item.lesson.tasteTags.includes(tasteType))
      ?.lesson ??
    null;
  const priorityRecommendation =
    priorityLesson === null
      ? null
      : (recommendations.find((item) => item.lesson.id === priorityLesson.id) ??
        null);
  const PriorityIcon = priorityLesson
    ? (TOPIC_ICONS[lessonTopic(priorityLesson)] ?? Sparkles)
    : Sparkles;

  const selectedRecommendation =
    selectedLessonId === null
      ? null
      : (recommendations.find((item) => item.lesson.id === selectedLessonId) ??
        null);

  const completedCount = LESSONS.filter((lesson) =>
    completedSet.has(lesson.id),
  ).length;
  const completedPercent =
    LESSONS.length === 0
      ? 0
      : Math.round((completedCount / LESSONS.length) * 100);

  function selectLesson(lessonId: string) {
    setParams({ bai: lessonId });
    setErrorMessage(null);
  }

  function resetFilters() {
    setQuery("");
    setSelectedTopic(null);
  }

  async function handleMarkCompleted(lessonId: string) {
    if (busyLessonId !== null) return;
    setBusyLessonId(lessonId);
    setErrorMessage(null);
    try {
      await markLessonCompleted(lessonId);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không lưu được tiến độ học. Vui lòng thử lại.",
      );
    } finally {
      setBusyLessonId(null);
    }
  }

  async function handleUnmarkCompleted(lessonId: string) {
    if (busyLessonId !== null) return;
    setBusyLessonId(lessonId);
    setErrorMessage(null);
    try {
      await unmarkLessonCompleted(lessonId);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Không cập nhật được tiến độ học. Vui lòng thử lại.",
      );
    } finally {
      setBusyLessonId(null);
    }
  }

  if (selectedRecommendation)
    return (
      <div className="mx-auto w-full max-w-5xl min-w-0">
        {errorMessage && <p role="alert">{errorMessage}</p>}
        <LessonDetail
          recommendation={selectedRecommendation}
          completed={completedSet.has(selectedRecommendation.lesson.id)}
          busy={busyLessonId === selectedRecommendation.lesson.id}
          onBack={() => {
            setParams({}, { replace: true });
            requestAnimationFrame(() =>
              document.getElementById("lesson-list")?.scrollIntoView(),
            );
          }}
          onMarkCompleted={() =>
            void handleMarkCompleted(selectedRecommendation.lesson.id)
          }
          onUnmarkCompleted={() =>
            void handleUnmarkCompleted(selectedRecommendation.lesson.id)
          }
        />
      </div>
    );

  return (
    <section
      id="lesson-list"
      aria-label="Bài học"
      className="gap-gutter-lg mx-auto flex max-w-5xl flex-col"
    >
      <header className="gap-gutter-md flex flex-wrap items-end justify-between">
        <div className="gap-gutter-xs flex flex-col">
          <Display accent="học">Bài</Display>
          <Body>Học tài chính cá nhân cho sinh viên</Body>
        </div>
        <div className="w-full sm:max-w-sm">
          <InputField
            label="Tìm kiếm bài học"
            variant="icon"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm bài học..."
            hint={null}
          />
        </div>
      </header>

      {errorMessage && (
        <div
          role="alert"
          className="bg-error-container text-on-error-container p-gutter-md text-body-md rounded-xl font-normal"
        >
          {errorMessage}
        </div>
      )}

      {data === undefined ? (
        <p
          role="status"
          className="text-body-md text-on-surface-variant font-normal"
        >
          Đang tải bài học...
        </p>
      ) : (
        <>
          {LESSONS.length > 0 && (
            <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-sm shadow-elevation-2 flex flex-col rounded-2xl border">
              <div className="gap-gutter-sm flex items-center justify-between">
                <div className="gap-gutter-sm flex items-center">
                  <span
                    className="bg-primary-soft text-on-primary-soft inline-flex size-10 shrink-0 items-center justify-center rounded-full"
                    aria-hidden="true"
                  >
                    <School className="size-5 shrink-0" />
                  </span>
                  <div className="flex flex-col">
                    <Label size="lg" tone="default">
                      Tiến độ học tập
                    </Label>
                    <span className="text-body-md text-on-surface-variant font-normal">
                      Đã học {completedCount}/{LESSONS.length} bài
                    </span>
                  </div>
                </div>
                <div className="gap-gutter-sm flex items-center">
                  <span className="text-title-lg text-on-surface font-medium tabular-nums">
                    {completedPercent}%
                  </span>
                  {completedPercent === 100 && (
                    <MascotXu variant="vui" className="size-12 sm:size-14" />
                  )}
                </div>
              </div>
              <div
                role="progressbar"
                aria-label="Tiến độ học tập"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={completedPercent}
                className="bg-surface-container h-2 w-full overflow-hidden rounded-full"
              >
                <div
                  className="from-primary-start to-primary-end h-full rounded-full bg-linear-to-r"
                  style={{ width: `${completedPercent}%` }}
                />
              </div>
            </div>
          )}

          {!hasQuery && priorityLesson !== null && (
            <section
              aria-label="Bài học ưu tiên cho bạn"
              className="border-primary/30 bg-primary-soft p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col rounded-2xl border"
            >
              <div className="gap-gutter-sm flex items-start justify-between">
                <div className="gap-gutter-sm flex items-center">
                  <span
                    className="bg-surface-container-lowest text-primary inline-flex size-11 shrink-0 items-center justify-center rounded-xl"
                    aria-hidden="true"
                  >
                    <PriorityIcon className="size-5.5 shrink-0" />
                  </span>
                  <div className="gap-gutter-xs flex flex-col">
                    <Label size="md" tone="on-primary-soft">
                      Bài học ưu tiên cho bạn
                    </Label>
                    <Title as="h2" size="lg">
                      {priorityLesson.title}
                    </Title>
                  </div>
                </div>
                <span className="bg-surface-container-lowest text-on-primary-soft px-gutter-sm py-gutter-xs text-label-md hidden shrink-0 items-center rounded-full font-medium sm:inline-flex">
                  {lessonTopic(priorityLesson)}
                </span>
              </div>
              <Body tone="default">{priorityLesson.summary}</Body>
              <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
                <div className="text-label-md text-on-primary-soft gap-gutter-xs flex flex-wrap items-center font-medium">
                  <span>
                    {priorityRecommendation?.reasons[0] ??
                      `Gợi ý theo khẩu vị ${TASTE_PROFILES[tasteType].label}`}
                  </span>
                  <span aria-hidden="true">•</span>
                  <span className="gap-gutter-xs inline-flex items-center">
                    <Headphones className="size-4 shrink-0" aria-hidden="true" />
                    {priorityLesson.minutes} phút nghe
                  </span>
                </div>
                <Button
                  onClick={() => selectLesson(priorityLesson.id)}
                  showArrow
                >
                  Học ngay
                </Button>
              </div>
            </section>
          )}

          {topics.length > 0 && (
            <div
              role="group"
              aria-label="Lọc theo chủ đề"
              className="gap-gutter-sm flex flex-wrap items-center"
            >
              <button
                type="button"
                aria-pressed={selectedTopic === null}
                onClick={() => setSelectedTopic(null)}
                className={cn(
                  PILL_BASE,
                  selectedTopic === null ? PILL_SELECTED : PILL_UNSELECTED,
                )}
              >
                Tất cả
              </button>
              {topics.map((topic) => {
                const selected = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedTopic(topic)}
                    className={cn(
                      PILL_BASE,
                      selected ? PILL_SELECTED : PILL_UNSELECTED,
                    )}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          )}

          {LESSONS.length === 0 ? (
            <LessonEmptyState
              title="Bài học sẽ sớm có mặt"
              description="Các bài học tài chính cá nhân ngắn gọn, dễ áp dụng cho sinh viên đang được chuẩn bị."
            />
          ) : visibleRecommendations.length > 0 ? (
            <ul
              aria-label="Danh sách bài học"
              className="gap-gutter-lg grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
            >
              {visibleRecommendations.map((item) => {
                const completed = completedSet.has(item.lesson.id);

                return (
                  <li
                    key={item.lesson.id}
                    className="gap-gutter-xs flex flex-col"
                  >
                    <LessonCard
                      status={completed ? "completed" : "not-started"}
                      title={item.lesson.title}
                      category={lessonTopic(item.lesson)}
                      duration={`${item.lesson.minutes} phút nghe`}
                      onAction={() => selectLesson(item.lesson.id)}
                      aria-label={`Mở bài học ${item.lesson.title}`}
                      className="flex-1"
                      icon={TOPIC_ICONS[lessonTopic(item.lesson)]}
                    />
                    {item.reasons.length > 0 && (
                      <ReasonList reasons={item.reasons.slice(0, 1)} />
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <LessonEmptyState
              title="Không tìm thấy bài học nào"
              description="Thử tìm bằng từ khoá khác hoặc chọn chủ đề Tất cả để xem đầy đủ các bài học hiện có."
              action={
                <Button onClick={resetFilters} showArrow={false}>
                  Xoá bộ lọc
                </Button>
              }
            />
          )}

          <section
            aria-labelledby="lesson-references-title"
            className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col rounded-2xl border"
          >
            <Title as="h2" size="lg" id="lesson-references-title">
              Tài liệu tham khảo
            </Title>
            {LESSON_REFERENCES.length > 0 ? (
              <ul className="gap-gutter-sm flex flex-col">
                {LESSON_REFERENCES.map((reference, index) => (
                  <li key={`${reference.title ?? "tai-lieu"}-${index}`}>
                    <ReferenceRow {...reference} />
                  </li>
                ))}
              </ul>
            ) : (
              <Body>Chưa có tài liệu nào</Body>
            )}
          </section>
        </>
      )}
    </section>
  );
}
