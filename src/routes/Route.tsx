import type { RouteObject } from "react-router-dom";
import Menu from "../component/pages/Menu";
import Login from "../component/pages";
import ProtectedRoute from "./ProtectedRoute";
import DetailedMenu from "../component/pages/DetailedMenu";
import Orders from "../component/pages/Orders";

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
  {
    path: "/orders",
    element: (
      <ProtectedRoute>
        <Orders />
      </ProtectedRoute>
    ),
  },
];

export default routes;
