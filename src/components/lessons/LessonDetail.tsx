import { useEffect } from "react";
import { ArrowLeft, CircleCheck, Clock, Headphones } from "lucide-react";
import type {
  LessonBlock,
  LessonRecommendation,
} from "../../services/lessonService.ts";
import { TASTE_PROFILES } from "../../services/tasteService.ts";
import { Body, Button, Headline, Label, Title } from "../ui/index.ts";
import { ReasonList } from "./ReasonList.tsx";
import { CHIP_CLASSES, PANEL_CLASSES, lessonTopic } from "./lessonHelpers.ts";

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
      <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-8 wrap-anywhere">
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
