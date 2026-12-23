import { Suspense } from "react";
import AIPRWriter from "./AIWriter";
import { Metadata } from "next";
import Loader from "@/components/globals/Loader";
import JsonLd from "@/components/globals/JSONLD";

export const metadata: Metadata = {
  title: "AI Press Release Writer",

  description:
    "Generate professional press releases in seconds with our AI-powered writer. Simply provide a topic, and let our advanced algorithms craft a compelling release for you.",

  keywords: [
    "AI press release writer",
    "generate press release",
    "professional press release",
    "AI content creation",
    "press release generator",
  ],

  alternates: {
    canonical: "https://zeestmedia.com/aiprwriter/",
    languages: {
      "en-US": "https://zeestmedia.com/aiprwriter/",
      "x-default": "https://zeestmedia.com/aiprwriter/",
    },
  },

  openGraph: {
    type: "website",
    title: "AI Press Release Writer",
    description:
      "Generate professional press releases in seconds with our AI-powered writer. Simply provide a topic, and let our advanced algorithms craft a compelling release for you.",
    url: "https://zeestmedia.com/aiprwriter/",
    siteName: "Zeest Media",
    images: [
      {
        url: "/website-images/photo-1504868584819-f8e8b4b6d7e3.webp",
        width: 1200,
        height: 630,
        alt: "AI Press Release Writer",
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
  "@id": "https://zeestmedia.com/aiprwriter/#software",
  "name": "Zeest Media AI PR Writer",
  "url": "https://zeestmedia.com/aiprwriter/",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "description": "An AI-powered press release writing tool that helps businesses create structured, professional press release drafts for their announcements and media communications.",
  "publisher": {
    "@id": "https://zeestmedia.com/#organization"
  }
};

const page = async () => {
  return (
    <Suspense fallback={<Loader />}>
      <AIPRWriter />
      <JsonLd data={softwareSchema} />
    </Suspense>
  );
};

export default page;