import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import TasteSurveyPage from "./pages/TasteSurveyPage.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <TasteSurveyPage />,
  },
  {
    path: "/survey",
    element: <TasteSurveyPage />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
