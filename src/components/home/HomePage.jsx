"use client";

import Hero from "@/components/home/Hero";
import FeaturedPackages from "@/components/home/FeaturedPackages";
import HowItWorks from "@/components/home/HowItWorks";
import Categories from "@/components/home/Categories";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Testimonials from "@/components/home/Testimonials";
import PartnerCTA from "@/components/home/PartnerCTA";

/** Client landing page composed of all home sections. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <Categories />
      <WhyChooseUs />
      <Testimonials />
      <PartnerCTA />
    </>
  );
}
