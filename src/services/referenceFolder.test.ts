import { it, expect, vi, afterEach } from "vitest";
import { readReference } from "./referenceFolder";
afterEach(() => {
  vi.unstubAllGlobals();
});
it("chỉ tải đúng PDF đã chọn", async () => {
  const fetchMock = vi.fn(
    async () =>
      new Response("%PDF-1.7", {
        headers: { "Content-Type": "application/pdf" },
      }),
  );
  vi.stubGlobal("fetch", fetchMock);
  const pdf = await readReference("B19", new AbortController().signal);
  expect(fetchMock).toHaveBeenCalledOnce();
  expect(fetchMock).toHaveBeenCalledWith(
    "/__lesson_pdf/B19",
    expect.objectContaining({ mode: "same-origin" }),
  );
  expect(pdf.type).toBe("application/pdf");
});
it.each([200, 403, 404])(
  "không mở trang HTML hoặc phản hồi lỗi %i",
  async (status) => {
    vi.stubGlobal("fetch", async () => new Response("html", { status }));
    await expect(
      readReference("B19", new AbortController().signal),
    ).rejects.toThrow();
  },
);
