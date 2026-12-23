import { useSearchParams } from "react-router";
import {
  Headphones,
  BookOpen,
  Wallet,
  ChartColumn,
  Landmark,
  Layers,
  CreditCard,
  Coins,
} from "lucide-react";
import type { LessonBlock } from "../services/lessonService.ts";
import { useEffect, useMemo, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { ArrowLeft, CircleCheck, Clock, School, Sparkles } from "lucide-react";
import {
  Body,
  Button,
  Card,
  Display,
  Headline,
  InputField,
  Label,
  LessonCard,
  Title,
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
  searchLessons,
  type Lesson,
  type LessonRecommendation,
} from "../services/lessonService.ts";
import {
  DEFAULT_TASTE_TYPE,
  getSavedProfile,
  TASTE_PROFILES,
} from "../services/tasteService.ts";
import { db, type Category, type SpendingType } from "../utils/db.ts";

const PANEL_CLASSES =
  "gap-gutter-md border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col rounded-2xl border shadow-sm";

const CHIP_CLASSES =
  "gap-gutter-xs px-gutter-sm py-gutter-xs text-label-md inline-flex items-center rounded-full font-medium";

// Nhãn chủ đề suy ra từ khẩu vị khi bài học chưa gắn categoryTags (bài mẫu).
const TASTE_TOPIC_LABELS: Record<SpendingType, string> = {
  saving: "Tiết kiệm",
  balanced: "Quản lý chi tiêu",
  relaxed: "Tiêu dùng thông minh",
};

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

// Tháng hiện tại theo lịch địa phương, dạng YYYY-MM.
function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
}

// Chủ đề hiển thị trên thẻ bài học: ưu tiên nhóm chi tiêu thật (categoryTags),
// chưa có thì lấy theo khẩu vị đầu tiên của bài.
function lessonTopic(lesson: Lesson): string {
  if (lesson.topic) return lesson.topic;
  const firstCategory = lesson.categoryTags[0];
  if (firstCategory) return firstCategory;
  const firstTaste = lesson.tasteTags[0];
  return firstTaste ? TASTE_TOPIC_LABELS[firstTaste] : "Bài học";
}

function ReasonList({ reasons }: { reasons: readonly string[] }) {
  return (
    <ul className="gap-gutter-xs flex flex-col">
      {reasons.map((reason) => (
        <li
          key={reason}
          className="gap-gutter-xs text-label-md text-on-surface-variant flex items-start font-normal"
        >
          <Sparkles
            className="text-primary mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{reason}</span>
        </li>
      ))}
    </ul>
  );
}

const icons: Record<string, typeof BookOpen> = {
  "Đầu tư": ChartColumn,
  "Kiến thức nền": BookOpen,
  OECD: Landmark,
  "Thanh toán": CreditCard,
  "Ngân sách": Wallet,
  "Tiết kiệm": Coins,
  "Phân bổ tiền": Layers,
};

function ReadingBlock({ block }: { block: LessonBlock }) {
  if (block.kind === "sub")
    return <h4 className="text-title-md mt-4 font-semibold">{block.text}</h4>;
  if (block.kind === "table") {
    if (block.rows[0]?.length === 1)
      return (
        <aside className="bg-primary-soft text-on-primary-soft rounded-xl p-4 whitespace-pre-line">
          {block.rows.flat().join("\n")}
        </aside>
      );
    return (
      <div
        className="border-outline-variant overflow-x-auto rounded-xl border"
        tabIndex={0}
      >
        <table className="w-full text-left text-sm leading-relaxed">
          <tbody>
            {block.rows.map((row, i) => (
              <tr
                key={i}
                className={
                  i === 0
                    ? "bg-primary-soft text-on-primary-soft"
                    : "even:bg-surface-container-low"
                }
              >
                {row.map((cell, j) => {
                  const Cell = i === 0 ? "th" : "td";
                  return (
                    <Cell
                      key={j}
                      className="min-w-32 p-3 align-top whitespace-pre-line"
                    >
                      {cell}
                    </Cell>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return (
    <p className="flex gap-3 leading-7 whitespace-pre-line">
      {block.kind === "bullet" && (
        <span className="text-primary" aria-hidden="true">
          •
        </span>
      )}
      <span>{block.text}</span>
    </p>
  );
}

interface LessonDetailProps {
  recommendation: LessonRecommendation;
  completed: boolean;
  busy: boolean;
  onBack: () => void;
  onMarkCompleted: () => void;
  onUnmarkCompleted: () => void;
}

function LessonDetail({
  recommendation,
  completed,
  busy,
  onBack,
  onMarkCompleted,
  onUnmarkCompleted,
}: LessonDetailProps) {
  const lesson = recommendation.lesson;
  useEffect(() => {
    document
      .getElementById("lesson-detail-title")
      ?.closest("section")
      ?.scrollIntoView({ block: "start" });
  }, [lesson.id]);

  return (
    <section aria-labelledby="lesson-detail-title" className={PANEL_CLASSES}>
      <Button
        variant="tertiary"
        iconLeft={ArrowLeft}
        onClick={onBack}
        className="self-start"
      >
        Quay lại danh sách
      </Button>

      <header className="gap-gutter-sm flex flex-col">
        <div className="gap-gutter-xs flex flex-wrap items-center">
          <span
            className={`${CHIP_CLASSES} bg-primary-soft text-on-primary-soft`}
          >
            {lessonTopic(lesson)}
          </span>
          <span className="gap-gutter-xs text-body-md text-on-surface-variant inline-flex items-center font-normal tabular-nums">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            <span>{lesson.minutes} phút đọc</span>
          </span>
          {completed && (
            <span
              className={`${CHIP_CLASSES} bg-success-container text-on-success-container`}
            >
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              <span>Đã học</span>
            </span>
          )}
        </div>
        <Headline as="h2" size="lg" id="lesson-detail-title">
          {lesson.title}
        </Headline>
        <Body size="lg">{lesson.summary}</Body>
      </header>

      {lesson.audio && (
        <div className="bg-primary-soft text-on-primary-soft rounded-2xl p-4">
          <div className="mb-3 flex items-center gap-2 font-medium">
            <Headphones size={20} /> Nghe bài học
            <a
              className="ml-auto text-sm underline"
              href={lesson.audio}
              download
            >
              Tải bản thu
            </a>
          </div>
          <audio
            controls
            preload="metadata"
            className="w-full"
            aria-label={lesson.title}
            src={lesson.audio}
          />
        </div>
      )}
      {lesson.audio && (
        <nav aria-label="Mục lục" className="flex flex-wrap gap-2">
          {lesson.sections.map((part, i) => (
            <button
              key={i}
              type="button"
              className="bg-surface-container-low hover:bg-primary-soft cursor-pointer rounded-xl px-3 py-2 text-sm"
              onClick={() =>
                document
                  .getElementById("part-" + i)
                  ?.scrollIntoView({ block: "start" })
              }
            >
              {part.heading}
            </button>
          ))}
        </nav>
      )}
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8 [overflow-wrap:anywhere]">
        {lesson.sections.map((section, index) => (
          <section
            key={index}
            id={"part-" + index}
            className="flex min-w-0 scroll-mt-20 flex-col gap-3"
          >
            <Title as="h3" size="lg">
              {section.blocks
                ? section.heading
                : index + 1 + ". " + section.heading}
            </Title>
            {section.blocks ? (
              section.blocks.map((block, i) => (
                <ReadingBlock key={i} block={block} />
              ))
            ) : (
              <Body>{section.body}</Body>
            )}
          </section>
        ))}
        {lesson.source && (
          <details className="bg-surface-container-low rounded-xl p-4 text-sm leading-6">
            <summary className="cursor-pointer font-medium">
              Tài liệu nguồn
            </summary>
            <p className="my-2 font-medium">{lesson.sourceTitle}</p>
            {lesson.source}
          </details>
        )}
      </div>

      <div className="gap-gutter-xs flex flex-wrap items-center">
        {lesson.tasteTags.map((tag) => (
          <span
            key={tag}
            className={`${CHIP_CLASSES} bg-surface-container-low text-on-surface-variant`}
          >
            Khẩu vị {TASTE_PROFILES[tag].label}
          </span>
        ))}
        {lesson.categoryTags.map((category) => (
          <span
            key={category}
            className={`${CHIP_CLASSES} bg-surface-container-low text-on-surface-variant`}
          >
            Nhóm {category}
          </span>
        ))}
      </div>

      {recommendation.reasons.length > 0 && (
        <div className="bg-surface-container-low p-gutter-md gap-gutter-xs flex flex-col rounded-xl">
          <Label size="md" tone="muted">
            Vì sao bài này phù hợp với bạn
          </Label>
          <ReasonList reasons={recommendation.reasons} />
        </div>
      )}

      <footer className="gap-gutter-sm border-outline-variant pt-gutter-md flex flex-wrap items-center justify-end border-t">
        {completed ? (
          <Button
            variant="secondary"
            onClick={onUnmarkCompleted}
            disabled={busy}
          >
            {busy ? "Đang cập nhật..." : "Đánh dấu chưa học"}
          </Button>
        ) : (
          <Button
            onClick={onMarkCompleted}
            disabled={busy}
            iconLeft={CircleCheck}
            showArrow={false}
          >
            {busy ? "Đang lưu..." : "Đánh dấu đã học"}
          </Button>
        )}
      </footer>
    </section>
  );
}

export default function LessonsPage() {
  const [month] = useState<string>(() => currentMonth());
  const [tasteType, setTasteType] = useState<SpendingType>(DEFAULT_TASTE_TYPE);
  const [query, setQuery] = useState("");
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

  // Giữ nguyên thứ tự gợi ý; khi tìm kiếm chỉ lọc còn những bài khớp truy vấn.
  const visibleRecommendations = useMemo<LessonRecommendation[]>(() => {
    if (!hasQuery) return recommendations;
    const matchedIds = new Set(
      searchLessons(LESSONS, trimmedQuery).map((lesson) => lesson.id),
    );
    return recommendations.filter((item) => matchedIds.has(item.lesson.id));
  }, [hasQuery, recommendations, trimmedQuery]);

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
            <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-sm flex flex-col rounded-2xl border shadow-sm">
              <div className="gap-gutter-sm flex items-center justify-between">
                <div className="gap-gutter-sm flex items-center">
                  <span
                    className="bg-primary-soft text-on-primary-soft inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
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
                <span className="text-title-lg text-on-surface font-medium tabular-nums">
                  {completedPercent}%
                </span>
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
                  className="bg-primary h-full rounded-full"
                  style={{ width: `${completedPercent}%` }}
                />
              </div>
            </div>
          )}

          {!hasQuery && priorityLesson !== null && (
            <section
              aria-label="Bài học ưu tiên cho bạn"
              className="gap-gutter-sm flex flex-col"
            >
              <Card
                variant="featured-orange"
                title="Bài học ưu tiên cho bạn"
                value={priorityLesson.title}
                description={priorityLesson.summary}
                icon={Sparkles}
              />
              <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
                <Body>
                  {priorityRecommendation?.reasons[0] ??
                    `Gợi ý theo khẩu vị ${TASTE_PROFILES[tasteType].label}`}{" "}
                  • {priorityLesson.minutes} phút đọc
                </Body>
                <Button
                  onClick={() => selectLesson(priorityLesson.id)}
                  showArrow
                >
                  Học ngay
                </Button>
              </div>
            </section>
          )}

          {visibleRecommendations.length > 0 ? (
            <ul
              aria-label="Danh sách bài học"
              className="gap-gutter-md grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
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
                      duration={
                        item.lesson.minutes +
                        " phút đọc" +
                        (item.lesson.audioSeconds
                          ? " · " +
                            Math.round(item.lesson.audioSeconds / 60) +
                            " phút nghe"
                          : "")
                      }
                      onAction={() => selectLesson(item.lesson.id)}
                      aria-label={`Mở bài học ${item.lesson.title}`}
                      className="flex-1"
                      icon={icons[lessonTopic(item.lesson)]}
                    />
                    {item.reasons.length > 0 && (
                      <ReasonList reasons={item.reasons.slice(0, 1)} />
                    )}
                  </li>
                );
              })}
            </ul>
          ) : hasQuery ? (
            <Card
              variant="action"
              badge={null}
              title="Không tìm thấy kết quả"
              description="Thử tìm bằng từ khoá khác hoặc xoá tìm kiếm để xem đầy đủ các bài học hiện có."
              actionLabel="Xoá tìm kiếm"
              onAction={() => setQuery("")}
            />
          ) : (
            <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-sm flex flex-col items-center rounded-2xl border text-center shadow-sm">
              <span
                className="bg-primary-soft text-on-primary-soft inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full"
                aria-hidden="true"
              >
                <School className="size-6 shrink-0" />
              </span>
              <Title as="h2" size="lg">
                Bài học sẽ sớm có mặt
              </Title>
              <Body className="text-center">
                Các bài học tài chính cá nhân ngắn gọn, dễ áp dụng cho sinh viên
                đang được chuẩn bị.
              </Body>
            </div>
          )}
        </>
      )}
    </section>
  );
}
