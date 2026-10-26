import { createBrowserRouter, Navigate } from "react-router-dom";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { UsersPage } from "../features/users/pages/UsersPage";
import { UserFormPage } from "../features/users/pages/UserFormPage";
import { UsersProvider } from "../features/users/context/UsersProvider";
import { AppLayout } from "../shared/components/AppLayout";
import { StudiesPage } from "../features/studies/pages/StudiesPage";
import { StudiesProvider } from "../features/studies/context/StudiesProvider";
import { StudyFormPage } from "../features/studies/pages/StudyFormPage";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    element: (
      <UsersProvider>
        <StudiesProvider>
        <AppLayout />
        </StudiesProvider>
      </UsersProvider>
    ),
    children: [
      { path: "/users", element: <UsersPage /> },
      { path: "/users/new", element: <UserFormPage mode="create" /> },
      { path: "/users/:userId/edit", element: <UserFormPage mode="edit" /> },
      { path: "/studies", element: <StudiesPage /> },
      { path: "/studies/new", element: <StudyFormPage mode="create" /> },
      { path: "/studies/:studyId/edit", element: <StudyFormPage mode="edit" /> },
    ],
  },
  { path: "*", element: <Navigate to="/login" replace /> },
]);
