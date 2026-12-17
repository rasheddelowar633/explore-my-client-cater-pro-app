"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, CalendarCheck, Wallet, UserRound, LogOut, Menu, X,
  Users, Tags, Receipt, Inbox, ChefHat, ArrowLeft,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/Navbar";
import { cn, avatarFallback } from "@/lib/utils";

export const NAV_CONFIG = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: Package },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: CalendarCheck },
    { href: "/dashboard/customer/payments", label: "Payments", icon: Wallet },
    { href: "/dashboard/customer/profile", label: "Profile", icon: UserRound },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: Package },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: Inbox },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: CalendarCheck },
    { href: "/dashboard/manager/payments", label: "Payments", icon: Wallet },
    { href: "/dashboard/manager/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/managers", label: "Catering Managers", icon: ChefHat },
    { href: "/dashboard/admin/customers", label: "Customers", icon: Users },
    { href: "/dashboard/admin/packages", label: "Packages", icon: Package },
    { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
  ],
};

const ROLE_HOME = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

function SidebarContent({ role, pathname, onNavigate }) {
  const nav = NAV_CONFIG[role] || [];
  return (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 flex items-center border-b border-white/10 shrink-0">
        <Link href="/" aria-label="CaterPro home">
          <Logo className="[&_span:first-child]:bg-brand-500 [&_.font-display]:text-white" size="sm" />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Dashboard navigation">
        {nav.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-brand-500 text-white shadow-sm shadow-brand-500/30"
                  : "text-cream/70 hover:text-white hover:bg-white/10"
              )}
            >
              <item.icon size={17} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-white/10 space-y-1 shrink-0">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cream/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={17} /> Back to site
        </Link>
      </div>
    </div>
  );
}

/**
 * Dashboard layout: responsive sidebar + header + profile section.
 * Role-specific navigation is driven by NAV_CONFIG.
 */
export default function DashboardShell({ children }) {
  const { user, loading, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);

  // Close menus on navigation (state adjusted during render)
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMobileOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  const role = user?.role || "customer";
  const nav = NAV_CONFIG[role] || [];
  const activeItem = nav.find((n) => (n.exact ? pathname === n.href : pathname.startsWith(n.href)));
  const title = activeItem?.label || "Dashboard";

  return (
    <div className="min-h-screen flex bg-cream">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-ink flex-col fixed inset-y-0 left-0 z-30">
        <SidebarContent role={role} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-64 bg-ink animate-fade-up">
            <button
              className="absolute top-3.5 right-3 p-1.5 text-cream/70 hover:text-white"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
            <SidebarContent role={role} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/85 backdrop-blur-md border-b border-line flex items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              className="lg:hidden p-2 rounded-lg text-ink-soft hover:bg-cream-dark"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="font-display text-base sm:text-lg font-semibold text-ink truncate">{title}</p>
              <p className="hidden sm:block text-xs text-muted truncate">
                {user?.name} · <span className="uppercase tracking-wide">{role}</span>
              </p>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-line hover:border-brand-300 hover:bg-brand-50 transition-colors"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <img
                src={user?.image || avatarFallback(user?.name || "U")}
                alt=""
                className="h-8 w-8 rounded-full object-cover bg-brand-100"
              />
              <span className="hidden sm:block text-sm font-medium text-ink max-w-[120px] truncate">
                {user?.name}
              </span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden />
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 rounded-xl border border-line bg-white shadow-card-hover overflow-hidden z-20 animate-fade-up"
                >
                  <div className="px-4 py-3 border-b border-line bg-cream/60">
                    <p className="text-sm font-semibold text-ink truncate">{user?.name}</p>
                    <p className="text-xs text-muted truncate">{user?.email}</p>
                  </div>
                  <Link
                    href={`${ROLE_HOME[role]}/profile`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-soft hover:bg-brand-50 hover:text-brand-700 transition-colors"
                  >
                    <UserRound size={15} /> Profile
                  </Link>
                  <Link
                    href="/"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-soft hover:bg-brand-50 hover:text-brand-700 transition-colors"
                  >
                    <ArrowLeft size={15} /> Back to site
                  </Link>
                  <button
                    onClick={signOut}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-line"
                  >
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>

        <footer className="px-6 py-4 text-xs text-muted border-t border-line">
          © {new Date().getFullYear()} CaterPro · Catering Service Management Platform
        </footer>
      </div>
    </div>
  );
}
