"use client";

// /contact — static contact page. NOTE: there is no backend contact endpoint;
// the form validates client-side and shows a success toast on submit.

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Bot,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Form";
import SectionHeading from "@/components/home/SectionHeading";

/** Real contact details — kept in sync with the values in Footer.jsx. */
const CONTACT_INFO = [
  {
    icon: Phone,
    title: "Phone",
    value: "+880 1700-000000",
    href: "tel:+8801700000000",
    note: "Sun – Thu, 9:00 AM – 6:00 PM (BST)",
  },
  {
    icon: Mail,
    title: "Email",
    value: "hello@caterpro.com",
    href: "mailto:hello@caterpro.com",
    note: "We reply within one business day",
  },
  {
    icon: MapPin,
    title: "Office",
    value: "12 Gulshan Avenue, Dhaka 1212",
    note: "Bangladesh",
  },
  {
    icon: Clock,
    title: "Business hours",
    value: "Sunday – Thursday",
    note: "9:00 AM – 6:00 PM (BST) · Fri & Sat closed",
  },
];

/** Short FAQ — booking flow and payment timing. */
const FAQS = [
  {
    q: "How do I book a catering package?",
    a: "Open a package, press “Sign in to book” (or “Book this package” if you’re logged in) and submit a request with your event type, date, location and guest count. The catering manager reviews it and confirms the quotation with you.",
  },
  {
    q: "When do I pay?",
    a: "You never pay upfront. Your booking moves through request → confirmation → preparation → service → completion, and you pay securely online only after your event is completed.",
  },
  {
    q: "Can I change or cancel a booking?",
    a: "Yes — track your request from your customer dashboard. You can cancel before the service starts, and the catering partner can confirm any changes with you directly.",
  },
  {
    q: "How do I become a catering partner?",
    a: "Create an account and choose the manager role (or use “Become a Catering Partner” on the home page). Once approved, you can publish packages, receive requests and manage your events from your dashboard.",
  },
];

const EMPTY = { name: "", email: "", subject: "", message: "" };

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!form.email.trim()) next.email = "Please enter your email.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      next.email = "Please enter a valid email address.";
    if (!form.subject.trim()) next.subject = "Please enter a subject.";
    if (!form.message.trim()) next.message = "Please write your message.";
    else if (form.message.trim().length < 10)
      next.message = "Please write at least 10 characters.";
    return next;
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // NOTE: there is no backend contact endpoint — this is client-side only.
    // A real integration would POST the payload to /api/contact here.
    toast.success(
      "Thanks for reaching out — we'll get back to you within one business day."
    );
    setForm(EMPTY);
    setErrors({});
  };

  return (
    <div className="min-h-full bg-cream">
      {/* Page header */}
      <section className="bg-white border-b border-line">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <SectionHeading
            eyebrow="Contact"
            title="Get in touch"
            subtitle="Questions about a package, a booking or becoming a catering partner? Send us a message — we usually reply within one business day."
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid gap-8 lg:grid-cols-2 items-start">
          {/* ------------------------------------------- contact info ---- */}
          <div>
            <div className="grid gap-5 sm:grid-cols-2">
              {CONTACT_INFO.map((item) => (
                <Card key={item.title} className="p-5">
                  <div className="h-11 w-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <item.icon size={20} aria-hidden="true" />
                  </div>
                  <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted">
                    {item.title}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="mt-1 block font-display text-base font-semibold text-ink hover:text-brand-700 transition-colors"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="mt-1 font-display text-base font-semibold text-ink">
                      {item.value}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-muted leading-relaxed">{item.note}</p>
                </Card>
              ))}
            </div>

            {/* Quick prompt toward the AI assistant */}
            {/* Dark helper card — plain div to avoid Card's white bg/border classes */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-ink p-5 shadow-card">
              <div className="flex items-start gap-3">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-white/10 text-gold-400 flex items-center justify-center">
                  <Bot size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-cream">
                    Need a quick answer?
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-cream/70">
                    Ask the CaterPro Assistant — bottom right. It can recommend
                    packages, explain the booking flow and payment rules instantly.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ------------------------------------------ contact form ---- */}
          <Card className="p-5 sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="h-10 w-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <MessageCircle size={19} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-ink">
                  Send a message
                </h2>
                <p className="text-sm text-muted">All fields are required.</p>
              </div>
            </div>

            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Name" htmlFor="ct-name" required error={errors.name}>
                  <Input
                    id="ct-name"
                    value={form.name}
                    onChange={set("name")}
                    invalid={!!errors.name}
                    maxLength={100}
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </Field>
                <Field label="Email" htmlFor="ct-email" required error={errors.email}>
                  <Input
                    id="ct-email"
                    type="email"
                    value={form.email}
                    onChange={set("email")}
                    invalid={!!errors.email}
                    maxLength={200}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </Field>
              </div>

              <Field label="Subject" htmlFor="ct-subject" required error={errors.subject}>
                <Input
                  id="ct-subject"
                  value={form.subject}
                  onChange={set("subject")}
                  invalid={!!errors.subject}
                  maxLength={200}
                  placeholder="Booking question, partnership…"
                />
              </Field>

              <Field label="Message" htmlFor="ct-message" required error={errors.message}>
                <Textarea
                  id="ct-message"
                  value={form.message}
                  onChange={set("message")}
                  invalid={!!errors.message}
                  rows={6}
                  maxLength={5000}
                  placeholder="Tell us how we can help…"
                />
              </Field>

              <div className="flex items-center justify-between gap-4 pt-1">
                <p className="text-xs text-muted">
                  We never share your details with third parties.
                </p>
                <Button type="submit" size="md">
                  <Send size={15} aria-hidden="true" /> Send message
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* --------------------------------------------------- FAQ ---- */}
        <section className="mt-14 border-t border-line pt-10" aria-labelledby="faq-heading">
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently asked questions"
            subtitle="Quick answers about booking, payments and joining as a partner."
          />

          <div className="grid gap-5 md:grid-cols-2">
            {FAQS.map((item) => (
              <Card key={item.q} className="p-5">
                <h3 className="font-display text-base font-semibold text-ink">
                  {item.q}
                </h3>
                <p className="mt-2 text-sm text-muted leading-relaxed">{item.a}</p>
              </Card>
            ))}
          </div>

          <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <Bot size={16} className="text-brand-500" aria-hidden="true" />
            Still curious? Ask the CaterPro Assistant — bottom right.
            <Link
              href="/packages"
              className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline"
            >
              Or browse packages <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
