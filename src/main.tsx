import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { z } from "zod";
import "./index.css";
import SettingsPage from "./pages/SettingsPage.tsx";
import TasteSurveyPage from "./pages/TasteSurveyPage.tsx";

// CSP khi build cấm eval nên bảo zod chạy chế độ jitless
z.config({ jitless: true });

const router = createBrowserRouter([
  {
    path: "/",
    element: <h1>Hello</h1>,
  },
  {
    path: "/settings",
    element: <SettingsPage />,
  },
  {
    path: "/survey",
    element: <TasteSurveyPage />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
