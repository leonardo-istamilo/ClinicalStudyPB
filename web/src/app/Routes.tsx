import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { UsersPage } from "../features/users/pages/UsersPage";
import { AppLayout } from "../shared/components/AppLayout";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <AppLayout />,
    children: [{ path: "/users", element: <UsersPage /> }],
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);