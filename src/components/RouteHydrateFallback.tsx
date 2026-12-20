import { LogoMark } from "./ui/Logo.tsx";

/**
 * Màn hình chờ của data router (`HydrateFallback`): hiện trong lúc
 * chunk của route lazy đầu tiên đang tải, thay vì màn hình trắng.
 */
export function RouteHydrateFallback() {
  return (
    <div className="bg-background text-on-surface grid min-h-screen place-items-center font-sans">
      <div className="gap-gutter-sm flex flex-col items-center">
        <LogoMark className="size-12" />
        <span className="text-body-md text-on-surface-variant">
          Đang tải...
        </span>
      </div>
    </div>
  );
}
