import type { RouteObject } from "react-router-dom";
import Menu from "../component/pages/Menu";
import Login from "../component/pages";
import ProtectedRoute from "./ProtectedRoute";
import DetailedMenu from "../component/pages/DetailedMenu";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Menu />,
  },
  {
    path: "/login",
    element: (
      <ProtectedRoute>
        <Login />
      </ProtectedRoute>
    ),
  },
  {
    path: "/menu/:id",
    element: <DetailedMenu />,
  },
];

export default routes;
