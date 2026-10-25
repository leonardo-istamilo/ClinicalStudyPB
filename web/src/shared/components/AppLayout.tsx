import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Brand } from "./Brand";

const navItems = [
  { to: "/users", label: "Gerenciar usuários", crumb: "Usuários" },
];

export function AppLayout() {
  const { pathname } = useLocation();
  const current = navItems.find((i) => pathname.startsWith(i.to));

  return (
    <div className="flex min-h-screen bg-[#f5f8fa] text-slate-800">
      <aside className="hidden w-64 shrink-0 flex-col bg-linear-to-b from-[#06454e] to-[#08736d] px-5 py-8 text-white lg:flex">
        <Brand light />
        <p className="mt-12 px-3 text-xs font-semibold uppercase tracking-[0.18em] text-teal-100/75">
          Painel de controle
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `mt-3 rounded-xl px-4 py-3 text-sm ${
                isActive ? "bg-white/15 font-semibold" : "text-white/70 hover:bg-white/10"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <div className="mt-3 rounded-xl px-4 py-3 text-sm text-white/55">
          Estudos clínicos <span className="text-xs">(em breve)</span>
        </div>
        <div className="mt-3 rounded-xl px-4 py-3 text-sm text-white/55">
          Relatórios <span className="text-xs">(em breve)</span>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
          <div className="lg:hidden"><Brand /></div>
          <p className="hidden text-sm text-slate-500 lg:block">
            Painel / <strong className="text-slate-700">{current?.crumb}</strong>
          </p>
        </header>
        <Outlet />
      </div>
    </div>
  );
}