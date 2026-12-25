import { ChartNoAxesColumn, FileText, LogOut, Moon, Settings, Sun, Users } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { useUiStore } from "../../store/uiStore.js";
import Avatar from "../ui/Avatar.jsx";
import Logo from "./Logo.jsx";

const LINKS = [
  { to: "/", label: "Dashboard", icon: ChartNoAxesColumn, end: true },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/settings", label: "Settings", icon: Settings },
];

const iconButton = "grid size-10 place-items-center rounded-lg text-muted hover:bg-ink/6 hover:text-ink";

const desktopLink = ({ isActive }) =>
  `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${
    isActive ? "bg-ink text-canvas" : "text-muted hover:bg-ink/6 hover:text-ink"
  }`;

const mobileLink = ({ isActive }) =>
  `flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold ${
    isActive ? "text-ink shadow-[inset_0_3px_0_var(--accent)]" : "text-muted"
  }`;

const Sidebar = () => {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useUiStore();
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  const tools = (
    <div className="flex">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
        className={iconButton}
      >
        <ThemeIcon className="size-4.5" />
      </button>
      <button type="button" onClick={logout} aria-label="Log out" className={iconButton}>
        <LogOut className="size-4.5" />
      </button>
    </div>
  );

  return (
    <>
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-2 md:hidden">
        <Logo />
        {tools}
      </header>

      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface p-4 md:flex">
        <div className="px-2 pt-2 pb-8">
          <Logo />
        </div>
        <nav aria-label="Main" className="space-y-1">
          {LINKS.map(({ label, icon: Icon, ...link }) => (
            <NavLink key={link.to} {...link} className={desktopLink}>
              <Icon aria-hidden="true" className="size-4.5" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="flex items-center gap-3 border-t border-line px-1 pt-4 pb-2">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.org.name}</p>
            </div>
          </div>
          {tools}
        </div>
      </aside>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {LINKS.map(({ label, icon: Icon, ...link }) => (
          <NavLink key={link.to} {...link} className={mobileLink}>
            <Icon aria-hidden="true" className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default Sidebar;
