import Footer from "@/components/globals/Footer";
import Navbar from "@/components/globals/Navbar";
import Whatsapp from "@/components/globals/Whatsapp";
import NewsRoomTeaser from "@/components/home/BlogTeaser";
import CompetitorComparison from "@/components/home/CompetitorComparison";
import CTASection from "@/components/home/CTASection";
import GEOvsSEO from "@/components/home/GEOvseSEO";
import HeroSection from "@/components/home/HeroSection";
import ServicesSection from "@/components/home/ServicesSection";
import StatsSection from "@/components/home/StatsSection";
import TestimonialsSection from "@/components/home/Testimonials";
import TrustTicker from "@/components/home/TrustTicker";
import TawkScript from "@/components/tawk/TawkScript";
import { Metadata } from "next";
import { Suspense } from "react";
import FAQ from "@/components/zm-newswire/zm-newswire/FAQ";
import Loader from "@/components/globals/Loader";

export const metadata: Metadata = {
  title: "Zeest Media | Press Release Distribution & Digital Marketing",
  description:
    "Zeest Media offers a range of products including press release distribution, content marketing, guest posting, web design and BPO services.",

  keywords: [
    "press release distribution",
    "digital marketing services",
    "content marketing",
    "guest posting services",
  ],

  alternates: {
    canonical: "https://zeestmedia.com",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-video-preview": -1,
      "max-snippet": -1,
    },
  },

  openGraph: {
    title: "Zeest Media | Press Release Distribution & Digital Marketing",
    description:
      "Zeest Media offers press release distribution, content marketing, guest posting, web design, and BPO services.",
    url: "https://zeestmedia.com",
    siteName: "Zeest Media",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/website-images/HERO-img.webp",
        width: 1200,
        height: 630,
        alt: "Home",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Zeest Media | Press Release Distribution & Digital Marketing",
    description:
      "Zeest Media offers press release distribution, content marketing, guest posting, web design, and BPO services.",
    creator: "@zeestmedia",
    images: ["/website-images/HERO-img.webp"],
  },

  category: "business",
};

export default function Home() {

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />
      <Whatsapp />
      <TawkScript />
      <main>
        <HeroSection />
        <TrustTicker />
        <StatsSection />
        <ServicesSection />
        <CompetitorComparison />
        <GEOvsSEO />
        <TestimonialsSection />
        <Suspense fallback={<Loader />}>
          <NewsRoomTeaser />
        </Suspense>
        <FAQ />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
