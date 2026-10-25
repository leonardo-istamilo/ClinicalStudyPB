import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { UsersPage } from "../features/users/pages/UsersPage";
import { AppLayout } from "../shared/components/AppLayout";
import { StudiesPage } from "../features/studies/pages/StudiesPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: <AppLayout />,
    children: [
        { path: "/users", element: <UsersPage /> },
        { path: "/studies", element: <StudiesPage /> },
    ],
    
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);