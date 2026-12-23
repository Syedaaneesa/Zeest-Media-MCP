import { Suspense } from "react";
import { Metadata } from "next";
import Loader from "@/components/globals/Loader";
import JsonLd from "@/components/globals/JSONLD";
import AIGeoReadiness from "./AIGeoReadiness";

export const metadata: Metadata = {
  title: "AI GEO-Readiness Scorer & Entity Optimizer",
  description:
    "Audit your press release for Generative Engine Optimization. Get a 0-100 score on how well ChatGPT, Perplexity, and Gemini will extract and cite it , then receive an optimized version.",
  keywords: [
    "GEO readiness",
    "AI press release auditor",
    "generative engine optimization",
    "press release optimizer",
    "LLM citation optimization",
    "entity optimization",
  ],
  alternates: {
    canonical: "https://zeestmedia.com/ai-press-release-geo-analyzer/",
    languages: {
      "en-US": "https://zeestmedia.com/ai-press-release-geo-analyzer/",
      "x-default": "https://zeestmedia.com/ai-press-release-geo-analyzer/",
    },
  },
  openGraph: {
    type: "website",
    title: "AI GEO-Readiness Scorer & Entity Optimizer",
    description:
      "Audit your press release for Generative Engine Optimization. Get a 0-100 score and an optimized version that LLMs can extract and cite.",
    url: "https://zeestmedia.com/ai-press-release-geo-analyzer/",
    siteName: "Zeest Media",
    images: [
      {
        url: "/website-images/photo-1504868584819-f8e8b4b6d7e3.webp",
        width: 1200,
        height: 630,
        alt: "AI GEO-Readiness Scorer",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://zeestmedia.com/ai-press-release-geo-analyzer/#software",
  name: "Zeest Media AI GEO-Readiness Scorer",
  url: "https://zeestmedia.com/ai-press-release-geo-analyzer/",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "An AI-powered press release auditor that scores drafts for Generative Engine Optimization (GEO) and rewrites them so LLMs can extract and cite the content accurately.",
  publisher: {
    "@id": "https://zeestmedia.com/#organization",
  },
};

const page = async () => {
  return (
    <Suspense fallback={<Loader />}>
      <AIGeoReadiness />
      <JsonLd data={softwareSchema} />
    </Suspense>
  );
};

export default page;