export async function readReference(key: string, signal: AbortSignal) {
  const response = await fetch("/__lesson_pdf/" + encodeURIComponent(key), {
    headers: { "X-Lesson-PDF": "1" },
    signal,
    mode: "same-origin",
    redirect: "error",
  });
  if (
    !response.ok ||
    response.headers.get("content-type")?.split(";")[0] !== "application/pdf"
  )
    throw new Error("PDF unavailable");
  return response.blob();
}
