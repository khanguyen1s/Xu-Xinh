import { describe, expect, it } from "vitest";
import { formatAudioTime } from "./lessonHelpers.ts";

describe("formatAudioTime", () => {
  it("định dạng giây thành m:ss", () => {
    expect(formatAudioTime(0)).toBe("0:00");
    expect(formatAudioTime(5)).toBe("0:05");
    expect(formatAudioTime(59)).toBe("0:59");
    expect(formatAudioTime(60)).toBe("1:00");
    expect(formatAudioTime(251)).toBe("4:11");
    expect(formatAudioTime(1226)).toBe("20:26");
  });

  it("làm tròn xuống phần giây lẻ", () => {
    expect(formatAudioTime(59.9)).toBe("0:59");
    expect(formatAudioTime(61.2)).toBe("1:01");
  });

  it("trả về 0:00 với giá trị âm hoặc không hợp lệ", () => {
    expect(formatAudioTime(-1)).toBe("0:00");
    expect(formatAudioTime(Number.NaN)).toBe("0:00");
    expect(formatAudioTime(Number.POSITIVE_INFINITY)).toBe("0:00");
  });
});
