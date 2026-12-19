import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export type TypographyElement =
  "h1" | "h2" | "h3" | "h4" | "p" | "span" | "div";

export type TypographyTone =
  | "default"
  | "muted"
  | "error"
  | "on-primary"
  | "on-primary-soft"
  | "on-warning-container"
  | "on-error-container"
  | "inherit";

const TONE_CLASSES: Record<TypographyTone, string> = {
  default: "text-on-surface",
  muted: "text-on-surface-variant",
  error: "text-error",
  "on-primary": "text-on-primary",
  "on-primary-soft": "text-on-primary-soft",
  "on-warning-container": "text-on-warning-container",
  "on-error-container": "text-on-error-container",
  inherit: "",
};

interface BaseTypographyProps extends HTMLAttributes<HTMLElement> {
  as?: TypographyElement;
  tone?: TypographyTone;
}

export interface DisplayProps extends BaseTypographyProps {
  /** Đoạn nhấn phụ màu `text-on-surface-variant`, ví dụ "nhẹ nhàng mỗi ngày". */
  accent?: ReactNode;
}

/**
 * Tiêu đề lớn nhất trang (display-lg / Light 300, responsive theo token
 * display-lg-mobile). Mặc định là `<h1>`.
 */
export function Display({
  as = "h1",
  tone = "default",
  accent,
  className,
  children,
  ...rest
}: DisplayProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={cn(
        "text-display-lg-mobile sm:text-display-lg font-light tabular-nums",
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      {children}
      {accent != null && (
        <>
          {" "}
          <span className="text-on-surface-variant">{accent}</span>
        </>
      )}
    </Tag>
  );
}

export interface HeadlineProps extends BaseTypographyProps {
  size?: "lg" | "md";
  /** Đoạn nhấn phụ màu `text-on-surface-variant`. */
  accent?: ReactNode;
}

/**
 * Tiêu đề khu vực (headline-lg 28px / Light 300, headline-md 20px / Regular).
 * Mặc định là `<h2>`.
 */
export function Headline({
  as = "h2",
  size = "lg",
  tone = "default",
  accent,
  className,
  children,
  ...rest
}: HeadlineProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={cn(
        size === "lg"
          ? "text-headline-lg font-light"
          : "text-headline-md font-normal",
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    >
      {children}
      {accent != null && (
        <>
          {" "}
          <span className="text-on-surface-variant">{accent}</span>
        </>
      )}
    </Tag>
  );
}

export interface TitleProps extends BaseTypographyProps {
  size?: "lg" | "md";
}

/**
 * Tiêu đề thẻ/khối (title-lg 18px, title-md 16px / Medium 500).
 * Mặc định là `<h3>`.
 */
export function Title({
  as = "h3",
  size = "lg",
  tone = "default",
  className,
  ...rest
}: TitleProps) {
  const Tag = as as ElementType;
  return (
    <Tag
      className={cn(
        size === "lg" ? "text-title-lg" : "text-title-md",
        "font-medium",
        TONE_CLASSES[tone],
        className,
      )}
      {...rest}
    />
  );
}

export interface BodyProps extends BaseTypographyProps {
  size?: "lg" | "md";
}

/**
 * Văn bản thân bài (body-lg 16px / body-md 14px, Regular 400).
 * Mặc định là `<p>` cỡ `md`, màu `text-on-surface-variant` như sheet.
 */
export function Body({
  as = "p",
  size = "md",
  tone,
  className,
  ...rest
}: BodyProps) {
  const Tag = as as ElementType;
  const resolvedTone = tone ?? (size === "lg" ? "default" : "muted");
  return (
    <Tag
      className={cn(
        size === "lg" ? "text-body-lg" : "text-body-md",
        "max-w-prose font-normal",
        TONE_CLASSES[resolvedTone],
        className,
      )}
      {...rest}
    />
  );
}

export interface LabelProps extends BaseTypographyProps {
  size?: "lg" | "md";
}

/**
 * Nhãn và metadata (label-lg 14px / label-md 12px, Medium 500).
 * Mặc định là `<span>` cỡ `md`, màu `text-on-surface-variant` như sheet.
 */
export function Label({
  as = "span",
  size = "md",
  tone,
  className,
  ...rest
}: LabelProps) {
  const Tag = as as ElementType;
  const resolvedTone = tone ?? (size === "lg" ? "default" : "muted");
  return (
    <Tag
      className={cn(
        size === "lg" ? "text-label-lg" : "text-label-md",
        "font-medium",
        TONE_CLASSES[resolvedTone],
        className,
      )}
      {...rest}
    />
  );
}
