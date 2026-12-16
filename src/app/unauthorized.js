import Link from "next/link";
import { ShieldAlert, Home, LayoutDashboard } from "lucide-react";
import Button from "@/components/ui/Button";
import { Logo } from "@/components/Navbar";

/** /unauthorized — meaningful access-denied page. */
export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-6 text-center">
      <Logo />
      <div className="mt-10 h-16 w-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
        <ShieldAlert size={30} />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-brand-600">Access denied</p>
      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-ink">
        You don’t have permission to view this page
      </h1>
      <p className="mt-3 text-sm sm:text-base text-muted max-w-md leading-relaxed">
        This area is reserved for a different role on CaterPro. If you believe this is a mistake,
        contact the administrator or switch to the correct account.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button size="lg">
            <Home size={16} /> Back to Home
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button size="lg" variant="secondary">
            <LayoutDashboard size={16} /> My Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
