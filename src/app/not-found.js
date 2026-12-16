import Link from "next/link";
import { Compass, Home } from "lucide-react";
import Button from "@/components/ui/Button";
import { Logo } from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-6 text-center">
      <Logo />
      <p className="mt-10 font-display text-7xl sm:text-8xl font-bold text-brand-500 select-none">404</p>
      <h1 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-ink">
        This page is off the menu
      </h1>
      <p className="mt-3 text-sm sm:text-base text-muted max-w-md leading-relaxed">
        The page you are looking for doesn’t exist or may have been moved. Let’s get you back to
        something delicious.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/">
          <Button size="lg">
            <Home size={16} /> Back to Home
          </Button>
        </Link>
        <Link href="/packages">
          <Button size="lg" variant="secondary">
            <Compass size={16} /> Browse Packages
          </Button>
        </Link>
      </div>
    </div>
  );
}
