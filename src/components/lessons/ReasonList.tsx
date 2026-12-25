import { Sparkles } from "lucide-react";

export function ReasonList({ reasons }: { reasons: readonly string[] }) {
  return (
    <ul className="gap-gutter-xs flex flex-col">
      {reasons.map((reason) => (
        <li
          key={reason}
          className="gap-gutter-xs text-label-md text-on-surface-variant flex items-start font-normal"
        >
          <Sparkles
            className="text-primary mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{reason}</span>
        </li>
      ))}
    </ul>
  );
}
