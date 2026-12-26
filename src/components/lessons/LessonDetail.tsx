import { useEffect } from "react";
import {
  ArrowLeft,
  BookOpen,
  CircleCheck,
  Headphones,
  Hourglass,
} from "lucide-react";
import type {
  LessonBlock,
  LessonRecommendation,
} from "../../services/lessonService.ts";
import { TASTE_PROFILES } from "../../services/tasteService.ts";
import { Body, Button, Label, ReferenceRow, Title } from "../ui/index.ts";
import { AudioPlayer } from "./AudioPlayer.tsx";
import { ReasonList } from "./ReasonList.tsx";
import { CHIP_CLASSES, TOPIC_ICONS, lessonTopic } from "./lessonHelpers.ts";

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

export function LessonDetail({
  recommendation,
  completed,
  busy,
  onBack,
  onMarkCompleted,
  onUnmarkCompleted,
}: LessonDetailProps) {
  const lesson = recommendation.lesson;
  const topic = lessonTopic(lesson);
  const TopicIcon = TOPIC_ICONS[topic] ?? BookOpen;

  useEffect(() => {
    document
      .getElementById("lesson-detail-title")
      ?.closest("section")
      ?.scrollIntoView({ block: "start" });
  }, [lesson.id]);

  return (
    <section
      aria-labelledby="lesson-detail-title"
      className="gap-gutter-md sm:gap-gutter-lg mx-auto flex w-full max-w-3xl min-w-0 flex-col"
    >
      <Button
        variant="secondary"
        iconLeft={ArrowLeft}
        onClick={onBack}
        className="self-start"
      >
        Quay lại danh sách
      </Button>

      <article className="border-outline-variant bg-surface-container-lowest shadow-elevation-2 flex flex-col overflow-hidden rounded-2xl border">
        <header className="border-outline-variant from-primary-soft to-surface-container-lowest gap-gutter-sm sm:gap-gutter-md p-gutter-lg sm:p-gutter-xl flex flex-col border-b bg-linear-to-br">
          <div className="gap-gutter-xs sm:gap-gutter-sm flex flex-wrap items-center">
            <span
              className={`${CHIP_CLASSES} bg-surface-container-lowest/90 text-on-primary-soft shadow-elevation-1`}
            >
              {topic}
            </span>
            <span
              className={`${CHIP_CLASSES} bg-surface-container-lowest/90 text-on-surface-variant tabular-nums shadow-elevation-1`}
            >
              <Headphones
                className="text-primary size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{lesson.minutes} phút nghe</span>
            </span>
            {completed ? (
              <span
                className={`${CHIP_CLASSES} bg-success-container text-on-success-container sm:ml-auto`}
              >
                <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
                <span>Đã học</span>
              </span>
            ) : (
              <span
                className={`${CHIP_CLASSES} bg-warning-container text-on-warning-container sm:ml-auto`}
              >
                <Hourglass className="size-4 shrink-0" aria-hidden="true" />
                <span>Đang học</span>
              </span>
            )}
          </div>

          <div className="gap-gutter-md flex items-center">
            <span
              className="bg-surface-container-lowest/95 text-primary inline-flex size-14 shrink-0 items-center justify-center rounded-2xl shadow-elevation-2 sm:size-16"
              aria-hidden="true"
            >
              <TopicIcon className="size-7 shrink-0 sm:size-8" />
            </span>
            <h1
              id="lesson-detail-title"
              className="text-on-surface min-w-0 text-[24px] leading-[32px] font-light tracking-[-0.015em] text-balance sm:text-[34px] sm:leading-[42px]"
            >
              {lesson.title}
            </h1>
          </div>

          <Body size="lg">{lesson.summary}</Body>
        </header>

        <div className="gap-gutter-lg p-gutter-lg sm:p-gutter-xl flex flex-col">
          {lesson.audio && (
            <AudioPlayer audioSrc={lesson.audio} title="Nghe bài học" />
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

          <div className="gap-gutter-xl flex min-w-0 flex-col wrap-anywhere">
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
          </div>

          {(lesson.sourceTitle || lesson.source) && (
            <section
              aria-labelledby="lesson-references-title"
              className="gap-gutter-sm flex flex-col"
            >
              <Title as="h2" size="md" id="lesson-references-title">
                Tài liệu tham khảo
              </Title>
              <div className="gap-gutter-xs flex flex-col">
                {lesson.sourceTitle && (
                  <ReferenceRow
                    type="book"
                    title={lesson.sourceTitle}
                    meta="Tài liệu nguồn"
                    actionLabel="Mở"
                  />
                )}
                {lesson.source && (
                  <details className="bg-surface-container-low rounded-xl p-4 text-sm leading-6">
                    <summary className="cursor-pointer font-medium">
                      Chi tiết nguồn
                    </summary>
                    <p className="my-2 wrap-anywhere">{lesson.source}</p>
                  </details>
                )}
              </div>
            </section>
          )}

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

          <footer className="border-outline-variant gap-gutter-sm pt-gutter-md flex flex-col-reverse border-t sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <Button
              variant="secondary"
              iconLeft={ArrowLeft}
              onClick={onBack}
              className="w-full sm:w-auto"
            >
              Quay lại danh sách
            </Button>
            {completed ? (
              <Button
                variant="secondary"
                onClick={onUnmarkCompleted}
                disabled={busy}
                className="w-full sm:w-auto"
              >
                {busy ? "Đang cập nhật..." : "Đánh dấu chưa học"}
              </Button>
            ) : (
              <Button
                onClick={onMarkCompleted}
                disabled={busy}
                iconLeft={CircleCheck}
                showArrow={false}
                className="w-full sm:w-auto"
              >
                {busy ? "Đang lưu..." : "Đánh dấu đã học"}
              </Button>
            )}
          </footer>
        </div>
      </article>
    </section>
  );
}
