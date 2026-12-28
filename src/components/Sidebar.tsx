import { NavLink } from "react-router-dom";
import { Home, LayoutGrid, Search, Bookmark, Info } from "lucide-react";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/browse", label: "Browse", icon: LayoutGrid },
  { to: "/search", label: "Search", icon: Search },
  { to: "/list", label: "My List", icon: Bookmark },
  { to: "/about", label: "About", icon: Info },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[84px] flex-col items-center border-r border-white/[0.06] bg-bg2/60 py-6 backdrop-blur-2xl md:flex">
      <NavLink to="/" className="group relative mb-10 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-aur-violet via-aur-cyan to-aur-pink p-[1.5px]">
        <span className="flex h-full w-full items-center justify-center rounded-2xl bg-bg2 font-display text-lg font-extrabold text-ink">
          M
        </span>
      </NavLink>

      <nav className="flex flex-1 flex-col gap-2.5">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `group relative flex h-12 w-12 items-center justify-center rounded-2xl transition-all duration-300 ${
                isActive
                  ? "text-ink"
                  : "text-muted hover:text-ink hover:bg-white/[0.05]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute inset-0 rounded-2xl bg-gradient-to-br from-aur-violet/25 to-aur-cyan/15 border border-aur-violet/40" />
                )}
                {isActive && (
                  <span className="absolute -left-[21px] h-6 w-[3px] rounded-r-full bg-gradient-to-b from-aur-violet to-aur-cyan" />
                )}
                <Icon size={20} strokeWidth={isActive ? 2.2 : 1.8} className="relative z-10" />
                <span className="pointer-events-none absolute left-[64px] z-50 whitespace-nowrap rounded-lg border border-white/10 bg-bg2/95 px-2.5 py-1.5 font-mono2 text-[10px] uppercase tracking-[0.2em] text-ink opacity-0 shadow-xl transition-opacity duration-200 group-hover:opacity-100">
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-aur-cyan pulse-soft" />
        <span className="font-mono2 text-[8px] uppercase tracking-[0.24em] text-muted/70">PD</span>
      </div>
    </aside>
  );
}

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="glass-strong mx-3 mb-3 flex items-center justify-around rounded-3xl px-2 py-2">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `tap-scale flex flex-col items-center gap-1 rounded-2xl px-3 py-1.5 ${
                isActive ? "text-ink" : "text-muted"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute -z-10" />
                )}
                <Icon size={19} strokeWidth={isActive ? 2.2 : 1.8} />
                <span
                  className={`font-mono2 text-[8px] uppercase tracking-[0.14em] ${
                    isActive ? "text-aur-cyan" : ""
                  }`}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
