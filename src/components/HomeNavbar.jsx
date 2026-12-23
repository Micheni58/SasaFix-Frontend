import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import Brand from "./Brand";

const navigationLinks = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
  { label: "Sign In", to: "/login" },
];

export default function HomeNavbar({ fixed = true }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const linkClass = (active) =>
    `rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
      active
        ? "bg-white/50 text-[#034d80] shadow-sm"
        : "text-[#034d80]/80 hover:bg-white/40 hover:text-[#034d80]"
    }`;

  const ctaClass =
    "rounded-lg bg-[#034d80] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-[#034d80]/20 transition hover:-translate-y-0.5 hover:bg-[#023c65]";

  const isActive = (to) =>
    to === "/signup" ? pathname.startsWith("/signup") : pathname === to;

  return (
    <header
      className={`${fixed ? "fixed inset-x-0 top-0 z-40" : "relative z-40"} border-b border-white/40 bg-white/40 shadow-[0_8px_32px_-12px_rgba(3,77,128,0.15)] backdrop-blur-xl backdrop-saturate-150`}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
        <Brand light={false} />
        <div className="hidden items-center gap-1 lg:flex">
          {navigationLinks.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              className={linkClass(isActive(to))}
              aria-current={isActive(to) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
          <Link
            to="/signup"
            className={ctaClass}
            aria-current={isActive("/signup") ? "page" : undefined}
          >
            Get Started
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className={`flex h-11 w-11 items-center justify-center rounded-xl border transition focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-200 lg:hidden ${
            menuOpen
              ? "border-sky-200 bg-sky-50 text-[#034d80]"
              : "border-white/60 bg-white/50 text-[#034d80] hover:bg-white/80"
          }`}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-site-navigation"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {menuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-x-0 bottom-0 top-18 z-0 bg-[#031f35]/55 backdrop-blur-sm lg:hidden"
        />
      )}
      <div
        id="mobile-site-navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`absolute inset-x-0 top-full z-10 max-h-[calc(100dvh-4.5rem)] origin-top overflow-y-auto overscroll-contain border-t border-white/10 bg-[#073b61]/95 p-4 text-white shadow-2xl shadow-slate-950/25 backdrop-blur-2xl backdrop-saturate-150 transition duration-200 ease-out lg:hidden ${
          menuOpen
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-2 opacity-0 pointer-events-none"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <p className="px-1 text-xs font-bold uppercase tracking-[0.16em] text-sky-200/70">Explore SasaFix</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {navigationLinks.map(({ label, to }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "border-sky-200/40 bg-white/15 text-white"
                      : "border-white/10 bg-white/5 text-sky-50 hover:border-white/25 hover:bg-white/10"
                  }`}
                >
                  {label}
                  <ArrowRight className={`h-4 w-4 ${active ? "text-sky-200" : "text-white/40"}`} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
          <Link
            to="/signup"
            onClick={() => setMenuOpen(false)}
            aria-current={isActive("/signup") ? "page" : undefined}
            className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#f28c28] px-4 py-2.5 text-center text-sm font-bold text-white shadow-lg shadow-black/15 transition hover:-translate-y-0.5 hover:bg-[#df761b]"
          >
            Get started <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}