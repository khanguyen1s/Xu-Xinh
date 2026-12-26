import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { z } from "zod";
import "./index.css";
import AppShell from "./layouts/AppShell.tsx";
import { RouteHydrateFallback } from "./components/RouteHydrateFallback.tsx";

// CSP khi build cấm eval nên bảo zod chạy chế độ jitless
z.config({ jitless: true });

// Lazy-load từng màn hình bằng thuộc tính `lazy` của data router:
// chunk chỉ tải khi điều hướng tới route (recharts nằm riêng ở Tổng quan).
const router = createBrowserRouter([
  {
    element: <AppShell />,
    HydrateFallback: RouteHydrateFallback,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("./pages/OverviewPage.tsx")).default,
        }),
      },
      {
        path: "expenses",
        lazy: async () => ({
          Component: (await import("./pages/ExpensesPage.tsx")).default,
        }),
      },
      {
        path: "budget",
        lazy: async () => ({
          Component: (await import("./pages/BudgetPage.tsx")).default,
        }),
      },
      {
        path: "lessons",
        lazy: async () => ({
          Component: (await import("./pages/LessonsPage.tsx")).default,
        }),
      },
      {
        path: "settings",
        lazy: async () => ({
          Component: (await import("./pages/SettingsPage.tsx")).default,
        }),
      },
    ],
  },
  // Chào mừng (bước 1/2) và khảo sát khẩu vị (bước 2/2) là luồng onboarding
  // độc lập, không nằm trong shell chính
  {
    path: "welcome",
    HydrateFallback: RouteHydrateFallback,
    lazy: async () => ({
      Component: (await import("./pages/WelcomePage.tsx")).default,
    }),
  },
  {
    path: "survey",
    HydrateFallback: RouteHydrateFallback,
    lazy: async () => ({
      Component: (await import("./pages/TasteSurveyPage.tsx")).default,
    }),
  },
]);

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
