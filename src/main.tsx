import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";

const router = createBrowserRouter([
  {
    path: "/",
    element: <h1>Hello</h1>,
  },
]);

createRoot(document.getElementById("root")!).render(
  <RouterProvider router={router} />,
);
