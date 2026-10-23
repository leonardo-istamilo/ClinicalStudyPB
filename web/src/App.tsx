import { LoginPage } from "./features/auth/pages/LoginPage";
import { UsersPage } from "./features/users/pages/UsersPage";

// Prévia local da Task #3276, disponível apenas com o servidor Vite em modo dev.
// A rota real e a autorização por perfil serão implementadas nas próximas tasks.
const isUsersPreview =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get("preview") === "users";

function App() {
  return isUsersPreview ? <UsersPage /> : <LoginPage />;
}

export default App;
