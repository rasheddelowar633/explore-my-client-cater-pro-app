"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LayoutDashboard, LogOut, UserRound, ChevronDown, ChefHat } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/Button";
import { cn, avatarFallback } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Logo({ className = "", size = "md" }) {
  const box = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const text = size === "sm" ? "text-lg" : "text-xl";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className={cn("bg-brand-600 text-white flex items-center justify-center shadow-sm shadow-brand-600/30", box)}>
        <ChefHat size={size === "sm" ? 17 : 19} />
      </span>
      <span className={cn("font-display font-bold tracking-tight text-ink", text)}>
        Cater<span className="text-brand-600">Pro</span>
      </span>
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const [prevPath, setPrevPath] = useState(pathname);

  // Close open menus when the route changes (state adjusted during render)
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const dashboardHref = user
    ? user.role === "admin"
      ? "/dashboard/admin"
      : user.role === "manager"
        ? "/dashboard/manager"
        : "/dashboard/customer"
    : "/login";

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="CaterPro home" className="shrink-0">
            <Logo />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-2 rounded-lg text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "text-brand-700 bg-brand-50"
                    : "text-ink-soft hover:text-brand-700 hover:bg-brand-50/60"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            {!loading && !user && (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
            {!loading && user && (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border border-line hover:border-brand-300 hover:bg-brand-50 transition-colors"
                >
                  <img
                    src={user.image || avatarFallback(user.name)}
                    alt={user.name}
                    className="h-7 w-7 rounded-full object-cover bg-brand-100"
                  />
                  <span className="text-sm font-medium text-ink max-w-[110px] truncate">{user.name}</span>
                  <ChevronDown size={14} className={cn("text-muted transition-transform", menuOpen && "rotate-180")} />
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-line bg-white shadow-card-hover overflow-hidden animate-fade-up"
                  >
                    <div className="px-4 py-3 border-b border-line bg-cream/60">
                      <p className="text-sm font-semibold text-ink truncate">{user.name}</p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 text-[11px] font-medium uppercase tracking-wide px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      href={dashboardHref}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-soft hover:bg-brand-50 hover:text-brand-700 transition-colors"
                    >
                      <LayoutDashboard size={15} /> Dashboard
                    </Link>
                    <Link
                      href={`${dashboardHref}/profile`}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-soft hover:bg-brand-50 hover:text-brand-700 transition-colors"
                    >
                      <UserRound size={15} /> Profile
                    </Link>
                    <button
                      onClick={signOut}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-line"
                    >
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}
            {loading && <div className="h-8 w-24 animate-pulse rounded-full bg-cream-dark" />}
          </div>

          {/* Mobile toggle */}
          <button
            className="lg:hidden p-2 rounded-lg text-ink-soft hover:bg-cream-dark"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-line bg-white animate-fade-up">
          <nav className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive(link.href) ? "text-brand-700 bg-brand-50" : "text-ink-soft hover:bg-cream-dark"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 pt-3 border-t border-line flex flex-col gap-2">
              {!loading && !user && (
                <>
                  <Link href="/login">
                    <Button variant="secondary" size="md" className="w-full">Log in</Button>
                  </Link>
                  <Link href="/register">
                    <Button size="md" className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
              {!loading && user && (
                <>
                  <div className="flex items-center gap-2.5 px-2 pb-1">
                    <img
                      src={user.image || avatarFallback(user.name)}
                      alt=""
                      className="h-8 w-8 rounded-full object-cover bg-brand-100"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{user.name}</p>
                      <p className="text-xs text-muted truncate">{user.email}</p>
                    </div>
                  </div>
                  <Link href={dashboardHref}>
                    <Button variant="secondary" size="md" className="w-full">
                      <LayoutDashboard size={15} /> Dashboard
                    </Button>
                  </Link>
                  <Button variant="ghost" size="md" className="w-full text-red-600" onClick={signOut}>
                    <LogOut size={15} /> Logout
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
