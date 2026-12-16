import HomePage from "@/components/home/HomePage";

export const metadata = {
  title: "Catering Packages, Weddings & Corporate Events",
  description:
    "Discover verified catering partners on CaterPro. Compare featured catering packages with transparent per-person pricing, submit your event requirements, book online and pay after your event is served.",
};

/** Home page — server component (metadata) that mounts the client-side landing page. */
export default function Page() {
  return <HomePage />;
}
