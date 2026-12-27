import { Download, FileArchive } from "lucide-react";
import { Title } from "./ui/index";

const archiveUrl =
  "https://github.com/khanguyen1s/Xu-Xinh/releases/download/tai-lieu-tham-khao-20261227/Tai-lieu-tham-khao.zip";

export function ReferenceArchive() {
  return (
    <section
      aria-labelledby="lesson-archive-title"
      className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col rounded-2xl border"
    >
      <Title as="h2" size="lg" id="lesson-archive-title">
        Tài liệu tham khảo
      </Title>
      <div className="flex flex-wrap items-center gap-4">
        <span className="bg-primary-soft text-on-primary-soft grid size-12 shrink-0 place-items-center rounded-xl">
          <FileArchive aria-hidden="true" size={24} />
        </span>
        <div className="min-w-0 flex-auto">
          <h3 className="text-title-md text-on-surface font-medium break-words">
            Tai-lieu-tham-khao.zip
          </h3>
          <p className="text-on-surface-variant mt-1 text-sm">
            19 tài liệu PDF · 130,3 MB · Ngày đăng{" "}
            <time dateTime="2026-12-27">27/12/2026</time>
          </p>
        </div>
        <a
          className="bg-primary from-primary-start to-primary-end text-on-primary inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-linear-to-r px-6 py-3 font-medium hover:opacity-90 focus-visible:ring-2 sm:w-auto"
          href={archiveUrl}
          download="Tai-lieu-tham-khao.zip"
          rel="noreferrer"
        >
          <Download aria-hidden="true" size={18} />
          Tải file ZIP
        </a>
      </div>
    </section>
  );
}
