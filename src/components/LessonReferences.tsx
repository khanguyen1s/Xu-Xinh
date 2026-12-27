import { useEffect, useState, useRef } from "react";
import { FileText, Download, ExternalLink } from "lucide-react";
import { referencesFor } from "../data/lessonReferences";
import type { Lesson } from "../services/lessonService";
import { readReference } from "../services/referenceFolder";
import { Title } from "./ui/index";

export function LessonReferences({ lesson }: { lesson: Lesson }) {
  const refs = referencesFor(lesson.id);
  const [active, setActive] = useState<{ name: string; url: string } | null>(
    null,
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const request = useRef<AbortController | null>(null);
  const url = active?.url;
  useEffect(
    () => () => {
      request.current?.abort();
    },
    [],
  );
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  async function openFile(key: string, name: string) {
    setError("");
    if (active?.name === name) {
      setActive(null);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(key);
    try {
      const pdf = await readReference(key, controller.signal);
      if (!controller.signal.aborted)
        setActive({ name, url: URL.createObjectURL(pdf) });
    } catch {
      if (!controller.signal.aborted)
        setError(
          "Không mở được " +
            name +
            ". Hãy chạy XuXinh trên localhost và kiểm tra thư mục Tai-lieu-tham-khao trong dự án.",
        );
    } finally {
      setBusy("");
    }
  }
  return (
    <section
      aria-labelledby="lesson-references-title"
      className="gap-gutter-sm flex flex-col"
    >
      <Title as="h2" size="md" id="lesson-references-title">
        Tài liệu tham khảo
      </Title>
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      {refs.map((ref) => {
        const isOpen = active?.name === ref.name && !!url;
        return (
          <article
            key={ref.name}
            className="border-outline-variant bg-surface-container-lowest overflow-hidden rounded-2xl border"
          >
            <div className="flex flex-wrap items-center gap-3 p-4">
              <span className="bg-primary-soft text-on-primary-soft grid size-10 place-items-center rounded-xl">
                <FileText aria-hidden="true" size={20} />
              </span>
              <div className="min-w-40 flex-1">
                <h3 className="text-on-surface font-medium wrap-anywhere">
                  {ref.title}
                </h3>
                <p className="text-on-surface-variant text-sm">PDF</p>
              </div>
              <button
                type="button"
                disabled={!!busy}
                onClick={() => void openFile(ref.key, ref.name)}
                aria-expanded={isOpen}
                aria-label={(isOpen ? "Đóng " : "Xem PDF ") + ref.title}
                className="bg-primary-soft text-on-primary-soft cursor-pointer rounded-full px-4 py-2 font-medium"
              >
                {busy === ref.key ? "Đang mở…" : isOpen ? "Đóng" : "Xem PDF"}
              </button>
            </div>
            {isOpen && (
              <>
                <div className="flex flex-wrap justify-end gap-5 px-4 pb-3 text-sm font-medium">
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1"
                  >
                    <ExternalLink size={16} />
                    Mở tab mới
                  </a>
                  <a
                    href={url}
                    download={ref.name}
                    className="inline-flex items-center gap-1"
                  >
                    <Download size={16} />
                    Tải PDF
                  </a>
                </div>
                <iframe
                  title={ref.title}
                  src={url}
                  className="h-[72vh] w-full border-0"
                />
              </>
            )}
          </article>
        );
      })}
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
