import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { useUiStore } from "../../store/uiStore.js";

const LINKS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/invoices", label: "Invoices" },
  { to: "/clients", label: "Clients" },
  { to: "/settings", label: "Settings" },
];

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const { menuOpen, toggleMenu, closeMenu } = useUiStore();

  return (
    <aside className="border-b border-line bg-white md:sticky md:top-0 md:flex md:h-screen md:w-56 md:shrink-0 md:flex-col md:border-r md:border-b-0">
      <div className="flex items-center justify-between px-4 py-3 md:py-5">
        <span className="flex items-center gap-2 text-lg font-semibold">
          <img src="/favicon.svg" alt="" className="size-7" />
          InvoiceFlow
        </span>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={toggleMenu}
          className="min-h-10 rounded-md border border-line px-3 text-sm md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </div>

      <div id="main-menu" className={`${menuOpen ? "flex" : "hidden"} flex-1 flex-col px-3 pb-3 md:flex`}>
        <nav className="space-y-1">
          {LINKS.map(({ label, ...link }) => (
            <NavLink
              key={link.to}
              {...link}
              onClick={closeMenu}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2.5 text-sm font-medium ${isActive ? "bg-brand-soft text-brand-dark" : "text-muted hover:bg-canvas hover:text-ink"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-4 border-t border-line px-3 pt-4 md:mt-auto">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.org.name}</p>
          <button type="button" onClick={logout} className="mt-2 min-h-9 text-sm font-medium text-brand hover:underline">
            Log out
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
