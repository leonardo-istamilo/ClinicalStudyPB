import { RouterProvider } from "react-router-dom";
import { router } from "./app/Routes";
import { AuthProvider } from "./features/auth/context/AuthProvider";
import { DevAuthPanel } from "./features/auth/components/DevAuthPanel";

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      {import.meta.env.DEV && (
        <DevAuthPanel onNavigate={(path) => void router.navigate(path)} />
      )}
    </AuthProvider>
  );
}
