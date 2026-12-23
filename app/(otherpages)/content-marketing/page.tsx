import React from 'react'
import ContentMarketingClient from './ContentMarketingClient'
import { TrendingUp } from "lucide-react";

import { Metadata } from 'next';
import JsonLd from '@/components/globals/JSONLD';
export const metadata: Metadata = {
  title: "Content Marketing Services | Boost Brand with Zeest Media",

  description:
    "Grow your brand with Zeest Media's professional content marketing services. We create SEO-driven content that builds trust and drives sales.",

  keywords: [
    "content marketing services",
    "SEO content writing",
    "brand content marketing",
    "digital content strategy",
  ],

  alternates: {
    canonical:
      "https://zeestmedia.com/content-marketing/",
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
    title:
      "Content Marketing Services | Boost Brand with Zeest Media",

    description:
      "Grow your brand with Zeest Media's professional content marketing services. We create SEO-driven content that builds trust and drives sales.",

    url: "https://zeestmedia.com/content-marketing/",
    siteName: "Zeest Media",
    locale: "en_US",
    type: "website",

    images: [
      {
        url: "/website-images/content-marketing.webp",
        width: 1200,
        height: 630,
        alt: "Content Marketing Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Content Marketing Services | Boost Brand with Zeest Media",

    description:
      "Grow your brand with Zeest Media's professional content marketing services. We create SEO-driven content that builds trust and drives sales.",

    creator: "@zeestmedia",
    images: ["/website-images/content-marketing.webp"],
  },

  category: "business",
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://zeestmedia.com/content-marketing/#service",
  "name": "Content Marketing Services",
  "serviceType": "Content Marketing",
  "url": "https://zeestmedia.com/content-marketing/",
  "description": "Zeest Media provides content marketing services, including strategic content planning, content creation, brand storytelling, and digital content distribution to help businesses build visibility and engage their audiences.",
  "provider": {
    "@id": "https://zeestmedia.com/#organization"
  },
  "areaServed": {
    "@type": "Country",
    "name": "United States"
  }
};

const page = () => {
  return (
    <div className="w-full min-h-screen bg-gray-50 pb-16">
      <div className="min-h-[80vh] relative bg-[#0B163F] pt-32  flex flex-col items-center justify-center pb-14 overflow-hidden">

        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6 border border-[#D34586]/30">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-semibold">High-DA Backlinks</span>
          </div>
          <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6">
            Content Marketing <span className="text-[#D34586]"> Services</span>
          </h1>
          <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">Zeest Media has access to over 100,000 websites across the globe for content publication, If you cannot find the specific website you are looking for, please contact us.</p>
        </div>
      </div>

      <ContentMarketingClient />
      <JsonLd data={serviceSchema} />
    </div>
  )
}

export default page