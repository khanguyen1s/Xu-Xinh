import { Headphones, Sparkles } from "lucide-react";
import type { Lesson } from "../../services/lessonService.ts";
import { TASTE_PROFILES } from "../../services/tasteService.ts";
import type { SpendingType } from "../../utils/db.ts";
import { Body, Button, Label, Title } from "../ui/index.ts";
import { TOPIC_ICONS, lessonTopic } from "./lessonHelpers.ts";

interface PriorityLessonBannerProps {
  lesson: Lesson;
  reason?: string;
  tasteType: SpendingType;
  onSelect: (lessonId: string) => void;
}

export function PriorityLessonBanner({
  lesson,
  reason,
  tasteType,
  onSelect,
}: PriorityLessonBannerProps) {
  const topic = lessonTopic(lesson);
  const PriorityIcon = TOPIC_ICONS[topic] ?? Sparkles;

  return (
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
              {lesson.title}
            </Title>
          </div>
        </div>
        <span className="bg-surface-container-lowest text-on-primary-soft px-gutter-sm py-gutter-xs text-label-md hidden shrink-0 items-center rounded-full font-medium sm:inline-flex">
          {topic}
        </span>
      </div>
      <Body tone="default">{lesson.summary}</Body>
      <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
        <div className="text-label-md text-on-primary-soft gap-gutter-xs flex flex-wrap items-center font-medium">
          <span>
            {reason ?? `Gợi ý theo khẩu vị ${TASTE_PROFILES[tasteType].label}`}
          </span>
          <span aria-hidden="true">•</span>
          <span className="gap-gutter-xs inline-flex items-center">
            <Headphones className="size-4 shrink-0" aria-hidden="true" />
            {lesson.minutes} phút nghe
          </span>
        </div>
        <Button onClick={() => onSelect(lesson.id)} showArrow>
          Học ngay
        </Button>
      </div>
    </section>
  );
}
