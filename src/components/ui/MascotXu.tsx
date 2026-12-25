import { cn } from "./cn";

export type MascotVariant = "vui" | "lo" | "ngu";

export interface MascotXuProps {
  variant: MascotVariant;
  /** Lớp kích thước/màu cho khung vuông, ví dụ `size-20`. */
  className?: string;
}

/**
 * Linh vật Xu dạng trang trí (ảnh thuần, `alt=""` vì chữ bên cạnh đã giải thích
 * tình trạng). Khung vuông ổn định để caller ép cỡ bằng `className`.
 */
export function MascotXu({ variant, className }: MascotXuProps) {
  return (
    <span
      className={cn("inline-flex aspect-square shrink-0", className)}
      aria-hidden="true"
    >
      <img
        src={`/mascot/xu-${variant}.svg`}
        alt=""
        aria-hidden="true"
        className="h-full w-full object-contain"
        draggable={false}
      />
    </span>
  );
}
