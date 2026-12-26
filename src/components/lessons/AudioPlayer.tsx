import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { Headphones, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "../ui/cn";
import { formatAudioTime } from "./lessonHelpers.ts";

export interface AudioPlayerProps {
  /** Đường dẫn tệp âm thanh; rỗng thì khối phát hiện trạng thái khoá. */
  audioSrc?: string;
  /** Nhãn khối phát; mặc định "Nghe bài học". */
  title?: string;
  className?: string;
}

const FOCUS_CLASSES =
  "focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none";

const VOLUME_BUTTON_CLASSES = cn(
  "text-on-surface-variant hover:bg-surface-container-lowest inline-flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent",
  FOCUS_CLASSES,
);

const SEEK_STEP_SECONDS = 5;

/**
 * Trình phát âm thanh bài học theo Stitch: nút phát tròn gradient, thanh tiến
 * độ tua được (chuột + phím mũi tên ±5 giây), nút tắt/bật tiếng. Đổi nguồn âm
 * thanh sẽ dựng lại player để reset thời gian và dừng bản cũ.
 */
export function AudioPlayer({
  audioSrc,
  title = "Nghe bài học",
  className,
}: AudioPlayerProps) {
  const normalizedSrc = audioSrc?.trim() ?? "";

  return (
    <AudioPlayerInner
      key={normalizedSrc}
      audioSrc={normalizedSrc}
      title={title}
      className={className}
    />
  );
}

interface AudioPlayerInnerProps {
  audioSrc: string;
  title: string;
  className?: string;
}

function AudioPlayerInner({
  audioSrc,
  title,
  className,
}: AudioPlayerInnerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);

  const hasSource = audioSrc !== "";

  const totalSeconds = mediaDuration > 0 ? mediaDuration : 0;
  const playedSeconds =
    totalSeconds > 0 ? Math.min(Math.max(currentTime, 0), totalSeconds) : 0;
  const progressPercent =
    totalSeconds > 0
      ? Math.min(100, Math.max(0, (playedSeconds / totalSeconds) * 100))
      : 0;
  const unavailableMessage = !hasSource
    ? "Chưa có bản nghe"
    : failed
      ? "Không tải được bản nghe"
      : null;
  const disabled = unavailableMessage !== null;
  const isPlaying = playing && !disabled;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hasSource) return;

    const handlePlay = () => setPlaying(true);
    const handlePause = () => setPlaying(false);
    const handleEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
      try {
        audio.currentTime = 0;
      } catch {
        // Một số trình duyệt chưa cho đặt lại thời gian khi chưa có metadata
      }
    };
    const handleDuration = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setMediaDuration(audio.duration);
      }
    };
    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      handleDuration();
    };
    const handleVolumeChange = () => setMuted(audio.muted);
    const handleError = () => {
      setPlaying(false);
      setFailed(true);
    };

    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadedmetadata", handleDuration);
    audio.addEventListener("durationchange", handleDuration);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("volumechange", handleVolumeChange);
    audio.addEventListener("error", handleError);

    return () => {
      audio.pause();
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadedmetadata", handleDuration);
      audio.removeEventListener("durationchange", handleDuration);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("volumechange", handleVolumeChange);
      audio.removeEventListener("error", handleError);
    };
  }, [hasSource]);

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || disabled) return;
    if (audio.paused) {
      void audio.play().catch(() => {
        setPlaying(false);
      });
    } else {
      audio.pause();
    }
  }

  function seekToSeconds(nextSeconds: number) {
    const audio = audioRef.current;
    if (!audio || disabled || totalSeconds <= 0) return;
    const clamped = Math.min(totalSeconds, Math.max(0, nextSeconds));
    try {
      audio.currentTime = clamped;
    } catch {
      // Bỏ qua nếu trình duyệt chưa sẵn sàng tua
    }
    setCurrentTime(clamped);
  }

  function handleSeekClick(event: MouseEvent<HTMLDivElement>) {
    if (disabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    seekToSeconds(ratio * totalSeconds);
  }

  function handleSeekKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    let next: number | null = null;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      next = playedSeconds - SEEK_STEP_SECONDS;
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      next = playedSeconds + SEEK_STEP_SECONDS;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = totalSeconds;
    }
    if (next === null) return;
    event.preventDefault();
    seekToSeconds(next);
  }

  function toggleMute() {
    const audio = audioRef.current;
    if (!audio || disabled) return;
    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setMuted(nextMuted);
  }

  const playLabel =
    unavailableMessage ?? (isPlaying ? "Tạm dừng bài học" : "Phát bài học");
  const volumeLabel =
    unavailableMessage ?? (muted ? "Bật âm thanh" : "Tắt tiếng");

  return (
    <section
      aria-label={title}
      className={cn(
        "gap-gutter-sm px-gutter-md py-gutter-sm sm:px-gutter-lg sm:py-gutter-md flex flex-col rounded-2xl border transition-colors duration-(--motion-state-change-duration) ease-(--motion-state-change-timing)",
        isPlaying
          ? "border-primary/35 bg-primary-soft/45"
          : "border-outline-variant bg-surface-container-low/70",
        className,
      )}
    >
      <div className="gap-gutter-sm flex flex-wrap items-center justify-between">
        <div className="gap-gutter-xs text-on-surface flex items-center">
          <Headphones
            className="text-primary size-[18px] shrink-0"
            aria-hidden="true"
          />
          <span className="text-title-md font-medium">{title}</span>
        </div>
        {unavailableMessage ? (
          <span className="text-label-md text-on-surface-variant font-medium">
            {unavailableMessage}
          </span>
        ) : (
          <span
            className={cn(
              "text-label-md font-medium tabular-nums",
              isPlaying ? "text-primary" : "text-on-surface-variant",
            )}
          >
            {formatAudioTime(playedSeconds)} / {formatAudioTime(totalSeconds)}
          </span>
        )}
      </div>

      <div
        role="group"
        aria-label="Điều khiển phát bài học"
        className="gap-gutter-sm sm:gap-gutter-md flex items-center"
      >
        <button
          type="button"
          onClick={togglePlayback}
          disabled={disabled}
          aria-label={playLabel}
          title={unavailableMessage ?? undefined}
          className={cn(
            "from-primary-start to-primary-end text-on-primary inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-linear-to-br shadow-elevation-1 transition-opacity duration-(--motion-state-change-duration) ease-(--motion-state-change-timing) hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:opacity-50",
            FOCUS_CLASSES,
          )}
        >
          {isPlaying ? (
            <Pause
              className="size-5.5 shrink-0 fill-current"
              aria-hidden="true"
            />
          ) : (
            <Play
              className="size-5.5 shrink-0 translate-x-px fill-current"
              aria-hidden="true"
            />
          )}
        </button>

        <div
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label="Tiến độ phát âm thanh"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPercent)}
          aria-valuetext={`${formatAudioTime(playedSeconds)} / ${formatAudioTime(totalSeconds)}`}
          aria-disabled={disabled || undefined}
          onClick={handleSeekClick}
          onKeyDown={handleSeekKeyDown}
          className={cn(
            "relative h-2 min-w-0 flex-1 rounded-full",
            isPlaying ? "bg-surface-container-lowest" : "bg-outline-variant/60",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
            FOCUS_CLASSES,
          )}
        >
          <div
            className="from-primary-start to-primary-end relative h-full rounded-full bg-linear-to-r"
            style={{ width: `${progressPercent}%` }}
          >
            {isPlaying && (
              <span
                className="border-surface-container-lowest bg-primary absolute top-1/2 right-0 size-3.5 translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-elevation-1"
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleMute}
          disabled={disabled}
          aria-label={volumeLabel}
          title={unavailableMessage ?? volumeLabel}
          className={VOLUME_BUTTON_CLASSES}
        >
          {muted ? (
            <VolumeX className="size-4.5 shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="size-4.5 shrink-0" aria-hidden="true" />
          )}
        </button>
      </div>

      <audio
        ref={audioRef}
        src={audioSrc || undefined}
        preload="metadata"
        className="hidden"
      />
    </section>
  );
}
