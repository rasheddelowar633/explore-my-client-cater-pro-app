"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Phone, Mail, Send, CheckCircle2 } from "lucide-react";
import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from "@/components/SocialIcons";
import { Logo } from "@/components/Navbar";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Catering Services" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const PAGE_LINKS = [
  { href: "/login", label: "Log in" },
  { href: "/register", label: "Create account" },
  { href: "/register?role=manager", label: "Become a Catering Partner" },
  { href: "/dashboard/customer", label: "Customer Dashboard" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const onSubscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="bg-ink text-cream mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Logo className="[&_span:first-child]:bg-brand-500 [&_.font-display]:text-white" />
            <p className="mt-4 text-sm leading-relaxed text-cream/70 max-w-xs">
              CaterPro is the centralized platform for discovering catering packages, requesting event
              bookings, and paying securely after your event is served.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { icon: FacebookIcon, label: "Facebook", href: "#" },
                { icon: InstagramIcon, label: "Instagram", href: "#" },
                { icon: XIcon, label: "X", href: "#" },
                { icon: YoutubeIcon, label: "YouTube", href: "#" },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="h-9 w-9 rounded-lg bg-white/10 hover:bg-brand-500 flex items-center justify-center text-cream/80 hover:text-white transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-cream/90">Quick Links</h4>
            <ul className="mt-4 space-y-2.5">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cream/70 hover:text-brand-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Important pages */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-cream/90">Account</h4>
            <ul className="mt-4 space-y-2.5">
              {PAGE_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-cream/70 hover:text-brand-300 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + newsletter */}
          <div>
            <h4 className="font-display text-sm font-semibold uppercase tracking-wider text-cream/90">Get in touch</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 text-brand-300 shrink-0" />
                12 Gulshan Avenue, Dhaka 1212, Bangladesh
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="text-brand-300 shrink-0" />
                <a href="tel:+8801700000000" className="hover:text-brand-300">+880 1700-000000</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="text-brand-300 shrink-0" />
                <a href="mailto:hello@caterpro.com" className="hover:text-brand-300">hello@caterpro.com</a>
              </li>
            </ul>

            <form onSubmit={onSubscribe} className="mt-5">
              <label htmlFor="newsletter" className="block text-xs font-medium uppercase tracking-wide text-cream/60 mb-1.5">
                Newsletter
              </label>
              <div className="flex gap-2">
                <input
                  id="newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="min-w-0 flex-1 rounded-lg bg-white/10 border border-white/15 px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/40 outline-none focus:border-brand-400 transition-colors"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="h-10 w-10 shrink-0 rounded-lg bg-brand-500 hover:bg-brand-600 flex items-center justify-center text-white transition-colors"
                >
                  {subscribed ? <CheckCircle2 size={17} /> : <Send size={16} />}
                </button>
              </div>
              {subscribed && <p className="mt-2 text-xs text-herb-300">Thanks for subscribing!</p>}
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-cream/50">
            © {new Date().getFullYear()} CaterPro. All rights reserved.
          </p>
          <p className="text-xs text-cream/50">
            Pay after service · Secure payments · Verified catering partners
          </p>
        </div>
      </div>
    </footer>
  );
}
