import { it, expect } from "vitest";
import { LESSONS } from "./lessons";
import { referencesFor } from "./lessonReferences";
it("gắn đúng danh mục PDF cho tám bài học", () => {
  const lists = LESSONS.map((l) => referencesFor(l.id));
  expect(lists.map((files) => files.length)).toEqual([2, 2, 3, 2, 2, 5, 3, 6]);
  for (const files of lists)
    expect(new Set(files.map((f) => f.name)).size).toBe(files.length);
  expect(new Set(lists.flat().map((f) => f.name)).size).toBe(19);
  expect(
    referencesFor("quan-ly-chi-tieu-bang-vi-dien-tu-va-the").map((f) => f.name),
  ).toEqual(["ví điện tử.pdf", "VIB - Sử dụng thẻ quản lý chi tiêu.pdf"]);
});
