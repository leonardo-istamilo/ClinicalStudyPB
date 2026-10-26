import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { ForbiddenPage } from "../features/auth/pages/ForbiddenPage";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import { routePermissions } from "../features/auth/access";
import { UsersPage } from "../features/users/pages/UsersPage";
import { UserFormPage } from "../features/users/pages/UserFormPage";
import { UsersProvider } from "../features/users/context/UsersProvider";
import { AppLayout } from "../shared/components/AppLayout";
import { StudiesPage } from "../features/studies/pages/StudiesPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    // Primeiro valida a sessao antes de montar o layout compartilhado.
    element: (
      <ProtectedRoute>
        <UsersProvider>
          <AppLayout />
        </UsersProvider>
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/users",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.users}>
            <UsersPage />
          </ProtectedRoute>
        ),
      },
      {
        path: "/users/new",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.users}>
            <UserFormPage mode="create" />
          </ProtectedRoute>
        ),
      },
      {
        path: "/users/:userId/edit",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.users}>
            <UserFormPage mode="edit" />
          </ProtectedRoute>
        ),
      },
      {
        path: "/studies",
        element: (
          <ProtectedRoute allowedRoles={routePermissions.studies}>
            <StudiesPage />
          </ProtectedRoute>
        ),
      },
      { path: "/403", element: <ForbiddenPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);
