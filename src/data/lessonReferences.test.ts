import { it, expect } from "vitest";
import { LESSONS } from "./lessons";
import { referencesFor } from "./lessonReferences";
it("gắn đúng danh mục nguồn cho tám bài học", () => {
  const lists = LESSONS.map((l) => referencesFor(l.id));
  expect(lists.map((files) => files.length)).toEqual([2, 2, 3, 2, 2, 5, 3, 6]);
  for (const files of lists)
    expect(new Set(files.map((f) => f.name)).size).toBe(files.length);
  expect(new Set(lists.flat().map((f) => f.name)).size).toBe(19);
  expect(
    referencesFor("quan-ly-chi-tieu-bang-vi-dien-tu-va-the").map((f) => f.name),
  ).toEqual(["ví điện tử.pdf", "VIB - Sử dụng thẻ quản lý chi tiêu.pdf"]);
});

it("liên kết nguồn sử dụng HTTPS và không trỏ vào máy cục bộ", () => {
  const entries = LESSONS.flatMap((l) => referencesFor(l.id));
  const urls = new Set(entries.map((r) => r.url).filter(Boolean));
  expect(urls.size).toBe(19);
  for (const url of urls) {
    const link = new URL(url!);
    expect(link.protocol).toBe("https:");
    expect(link.hostname).not.toMatch(/localhost|127[.]0[.]0[.]1/);
  }
});
