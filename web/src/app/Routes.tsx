import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { UsersPage } from "../features/users/pages/UsersPage";
import { UserFormPage } from "../features/users/pages/UserFormPage";
import { UsersProvider } from "../features/users/context/UsersProvider";
import { AppLayout } from "../shared/components/AppLayout";
import { StudiesPage } from "../features/studies/pages/StudiesPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: (
      <UsersProvider>
        <AppLayout />
      </UsersProvider>
    ),
    children: [
      { path: "/users", element: <UsersPage /> },
      { path: "/users/new", element: <UserFormPage mode="create" /> },
      { path: "/users/:userId/edit", element: <UserFormPage mode="edit" /> },
      { path: "/studies", element: <StudiesPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);
