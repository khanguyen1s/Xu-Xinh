import { ExternalLink, FileText } from "lucide-react";
import { referencesFor } from "../data/lessonReferences";
import type { Lesson } from "../services/lessonService";
import { Title } from "./ui/index";

export function LessonReferences({ lesson }: { lesson: Lesson }) {
  const refs = referencesFor(lesson.id);
  if (!refs.length && !lesson.source) return null;
  return (
    <section
      aria-labelledby="lesson-references-title"
      className="gap-gutter-sm flex flex-col"
    >
      <Title as="h2" size="md" id="lesson-references-title">
        Tài liệu tham khảo
      </Title>
      {refs.map(({ key, title, url }) => (
        <article
          key={key}
          className="border-outline-variant bg-surface-container-lowest flex flex-wrap items-center gap-3 rounded-2xl border p-4"
        >
          <span className="bg-primary-soft text-on-primary-soft grid size-10 place-items-center rounded-xl">
            <FileText aria-hidden="true" size={20} />
          </span>
          <div className="min-w-40 flex-1">
            <h3 className="text-on-surface font-medium wrap-anywhere">
              {title}
            </h3>
            {url && (
              <p className="text-on-surface-variant text-sm wrap-anywhere">
                {new URL(url).hostname.replace(/^www\./, "")}
              </p>
            )}
          </div>
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Đọc tại nguồn " + title + " (mở tab mới)"}
              className="bg-primary-soft text-on-primary-soft inline-flex items-center gap-2 rounded-full px-4 py-2 font-medium hover:underline focus-visible:ring-2"
            >
              Đọc tại nguồn <ExternalLink aria-hidden="true" size={16} />
            </a>
          )}
        </article>
      ))}
      {lesson.source && (
        <details className="bg-surface-container-low rounded-xl p-4 text-sm leading-6">
          <summary className="cursor-pointer font-medium">
            Chi tiết nguồn
          </summary>
          <p className="my-2 wrap-anywhere">{lesson.source}</p>
        </details>
      )}
    </section>
  );
}
