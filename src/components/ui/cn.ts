export type ClassValue = string | false | null | undefined;

/** Ghép các lớp Tailwind, bỏ qua giá trị rỗng hoặc `false`. */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
