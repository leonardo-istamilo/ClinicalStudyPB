import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getVisibleNavigationItems } from "../../features/auth/access";
import { useAuth } from "../../features/auth/context/AuthContext";
import { Brand } from "./Brand";
import { DevHttpErrorPanel } from "../../features/auth/components/DevHttpErrorPanel";

export function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // A mesma matriz usada pelo ProtectedRoute determina os menus visiveis.
  const visibleItems = getVisibleNavigationItems(user?.role);
  const current = visibleItems.find(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  );

  function handleLogout() {
    // Navega primeiro para o ProtectedRoute não gravar a página atual
    // em state.from e devolver o próximo usuário para ela depois do login.
    navigate("/login", { replace: true });
    logout();
  }

  return (
    <div className="flex min-h-screen bg-[#f5f8fa] text-slate-800">
      <aside className="hidden w-64 shrink-0 flex-col bg-linear-to-b from-[#06454e] to-[#08736d] px-5 py-8 text-white lg:flex print:hidden">
        <Brand light />
        <nav aria-label="Navegação principal" className="mt-12">
          <p className="px-3 text-xs font-semibold uppercase tracking-[0.18em] text-teal-100/75">
            Painel de controle
          </p>
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `mt-3 block rounded-xl px-4 py-3 text-sm ${
                  isActive
                    ? "bg-white/15 font-semibold"
                    : "text-white/70 hover:bg-white/10"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {visibleItems.length === 0 && (
            <p className="mt-3 px-3 text-sm text-white/75">
              Nenhuma página disponível para este perfil.
            </p>
          )}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8 print:hidden">
          <div className="lg:hidden">
            <Brand />
          </div>
          <p className="hidden text-sm text-slate-500 lg:block">
            Painel /{" "}
            <strong className="text-slate-700">
              {current?.crumb ?? "Início"}
            </strong>
          </p>

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden text-sm text-slate-600 sm:block">
                {user.name}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              Sair
            </button>
          </div>
        </header>

        {/* O menu anterior ficava escondido em telas pequenas. */}
        {visibleItems.length > 0 && (
          <nav
            aria-label="Navegação principal em telas pequenas"
            className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 lg:hidden sm:px-8 print:hidden"
          >
            {visibleItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `shrink-0 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-teal-700 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}

        {import.meta.env.DEV && (
          <div className="print:hidden">
            <DevHttpErrorPanel />
          </div>
        )}
        <Outlet />
      </div>
    </div>
  );
}
