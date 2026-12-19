import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { z } from "zod";
import "./index.css";
import AppShell from "./layouts/AppShell.tsx";
import BudgetPage from "./pages/BudgetPage.tsx";
import ExpensesPage from "./pages/ExpensesPage.tsx";
import LessonsPage from "./pages/LessonsPage.tsx";
import OverviewPage from "./pages/OverviewPage.tsx";
import SettingsPage from "./pages/SettingsPage.tsx";
import TasteSurveyPage from "./pages/TasteSurveyPage.tsx";

// CSP khi build cấm eval nên bảo zod chạy chế độ jitless
z.config({ jitless: true });

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <OverviewPage /> },
      { path: "expenses", element: <ExpensesPage /> },
      { path: "budget", element: <BudgetPage /> },
      { path: "lessons", element: <LessonsPage /> },
      { path: "settings", element: <SettingsPage /> },
    ],
  },
  // Khảo sát khẩu vị là luồng onboarding độc lập, không nằm trong shell chính
  { path: "survey", element: <TasteSurveyPage /> },
]);

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
