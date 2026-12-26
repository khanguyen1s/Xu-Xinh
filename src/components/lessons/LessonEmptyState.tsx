import type { ReactNode } from "react";
import { Body, MascotXu, Title } from "../ui/index.ts";

interface LessonEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function LessonEmptyState({
  title,
  description,
  action,
}: LessonEmptyStateProps) {
  return (
    <div className="border-outline-variant bg-surface-container-lowest p-gutter-lg gap-gutter-md shadow-elevation-2 flex flex-col items-center rounded-2xl border text-center">
      <MascotXu variant="ngu" className="size-24 sm:size-28" />
      <div className="gap-gutter-xs flex flex-col items-center">
        <Title as="h2" size="lg">
          {title}
        </Title>
        <Body className="text-center">{description}</Body>
      </div>
      {action}
    </div>
  );
}
