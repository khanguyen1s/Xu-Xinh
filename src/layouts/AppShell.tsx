import { Navigate, NavLink, Outlet } from "react-router";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookOpen,
  LayoutDashboard,
  Plus,
  ReceiptText,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { LogoMark } from "../components/ui/Logo.tsx";
import { getSavedProfile } from "../services/tasteService.ts";

/**
 * Khung giao diện chung (foundation) theo Stitch:
 * - Máy tính: sidebar 256px bên trái, mục đang chọn dạng viên thuốc `primary-soft`.
 * - Điện thoại: thanh trên cùng có logo + bánh răng Cài đặt; thanh dưới đáy
 *   gồm 4 mục (Tổng quan, Khoản chi, Ngân sách, Bài học) và nút `+` nổi ở giữa.
 */

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/expenses", label: "Khoản chi", icon: ReceiptText },
  { to: "/budget", label: "Ngân sách", icon: Wallet },
  { to: "/lessons", label: "Bài học", icon: BookOpen },
];

const SETTINGS_ITEM: NavItem = {
  to: "/settings",
  label: "Cài đặt",
  icon: Settings,
};

function navClassName({ isActive }: { isActive: boolean }): string {
  return [
    "inline-flex items-center gap-gutter-sm rounded-full px-gutter-md py-gutter-sm text-label-lg transition-colors",
    isActive
      ? "bg-primary-soft font-medium text-on-primary-soft"
      : "text-on-surface-variant hover:bg-secondary-container hover:text-on-surface",
  ].join(" ");
}

function Brand() {
  return (
    <span className="gap-gutter-sm inline-flex items-center">
      <LogoMark className="size-9" />
      <span className="text-title-lg text-on-surface font-semibold">
        Xu Xinh
      </span>
    </span>
  );
}

export default function AppShell() {
  // Cổng vào lần đầu: chưa có profile (chưa làm khảo sát và chưa bỏ qua)
  // thì đẩy sang /welcome (bước 1/2 kết nối AI) trước khi vào khảo sát.
  // Sau khi xoá toàn bộ dữ liệu ở Cài đặt, profile cũng mất nên lần điều
  // hướng kế tiếp sẽ quay lại chào mừng như lần đầu.
  const profile = useLiveQuery(() => getSavedProfile());
  if (profile === undefined) {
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
  if (profile === null) {
    return <Navigate to="/welcome" replace />;
  }

  return (
    <div className="bg-background text-on-surface min-h-screen font-sans">
      <div className="flex">
        {/* Sidebar — bản máy tính */}
        <aside className="w-sidebar gap-section border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-lg sticky top-0 hidden h-screen shrink-0 flex-col border-r md:flex">
          <Brand />
          <nav
            aria-label="Điều hướng chính"
            className="gap-gutter-xs flex flex-col"
          >
            {[...NAV_ITEMS, SETTINGS_ITEM].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={navClassName}
              >
                <item.icon className="size-5 shrink-0" aria-hidden />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Thanh trên cùng — bản điện thoại */}
          <header className="border-outline-variant bg-surface-container-lowest px-page-margin py-gutter-sm sticky top-0 z-20 flex items-center justify-between border-b md:hidden">
            <Brand />
            <NavLink
              to="/settings"
              aria-label="Cài đặt"
              className="text-on-surface-variant hover:bg-secondary-container grid size-10 place-items-center rounded-full"
            >
              <Settings className="size-5" aria-hidden />
            </NavLink>
          </header>

          <div className="py-gutter-lg sm:px-page-margin md:pb-gutter-lg px-4 pb-28">
            <Outlet />
          </div>
        </div>
      </div>

      {/* Thanh điều hướng dưới đáy — bản điện thoại */}
      <nav
        aria-label="Điều hướng chính"
        className="border-outline-variant bg-surface-container-lowest fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="relative grid grid-cols-5">
          {NAV_ITEMS.slice(0, 2).map((item) => (
            <MobileNavItem key={item.to} item={item} />
          ))}
          <div className="flex items-start justify-center">
            <NavLink
              to="/expenses"
              aria-label="Thêm khoản chi"
              className="bg-primary from-primary-start to-primary-end text-on-primary grid size-12 -translate-y-4 place-items-center rounded-full bg-linear-to-r shadow-elevation-3-orange"
            >
              <Plus className="size-6" aria-hidden />
            </NavLink>
          </div>
          {NAV_ITEMS.slice(2).map((item) => (
            <MobileNavItem key={item.to} item={item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function MobileNavItem({ item }: { item: NavItem }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        [
          "py-gutter-sm text-label-md flex flex-col items-center gap-1",
          isActive
            ? "text-on-primary-soft font-medium"
            : "text-on-surface-variant",
        ].join(" ")
      }
    >
      <item.icon className="size-5" aria-hidden />
      {item.label}
    </NavLink>
  );
}
