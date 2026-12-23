import JsonLd from '@/components/globals/JSONLD';
import SeoGeo from './SeoGeo'
import { Metadata } from 'next';

export const metadata: Metadata = {
    title:
        "SEO & GEO Services | Search & AI Visibility Optimization - Zeest Media",

    description:
        "Boost your brand visibility with Zeest Media's SEO & GEO services. We optimize websites for Google search rankings and AI-powered platforms like ChatGPT, Gemini, and Perplexity to drive more organic traffic and qualified leads.",

    keywords: [
        "SEO services",
        "GEO services",
        "Generative Engine Optimization",
        "AI search optimization",
        "ChatGPT optimization",
        "Google SEO",
        "website SEO",
        "search engine optimization",
        "AI visibility optimization",
        "organic traffic growth",
        "technical SEO",
        "local SEO",
        "content optimization",
        "search rankings",
        "Zeest Media SEO"
    ],

    alternates: {
        canonical: "https://zeestmedia.com/seo-and-geo",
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
            "SEO & GEO Services | Search & AI Visibility Optimization - Zeest Media",

        description:
            "Improve rankings on Google and increase visibility across AI search platforms with Zeest Media's SEO & GEO strategies, technical optimization, and content marketing solutions.",

        url: "https://zeestmedia.com/seo-and-geo",
        siteName: "Zeest Media",
        locale: "en_US",
        type: "website",

        images: [
            {
                url: "/website-images/photo-1504868584819-f8e8b4b6d7e3.webp",
                width: 1200,
                height: 630,
                alt: "SEO & GEO Services by Zeest Media",
            },
        ],
    },

    twitter: {
        card: "summary_large_image",

        title:
            "SEO & GEO Services | Search & AI Visibility Optimization - Zeest Media",

        description:
            "Get found on Google, ChatGPT, Gemini, and other AI search platforms with Zeest Media's advanced SEO & GEO services.",

        creator: "@zeestmedia",
        images: ["/website-images/photo-1504868584819-f8e8b4b6d7e3.webp"],
    },

    category: "business",
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://zeestmedia.com/seo-and-geo/#service",
  "name": "SEO and GEO Optimization",
  "serviceType": [
    "Search Engine Optimization",
    "Generative Engine Optimization"
  ],
  "url": "https://zeestmedia.com/seo-and-geo/",
  "description": "Zeest Media provides SEO and Generative Engine Optimization services to improve website visibility, search performance, content discoverability, and brand presence across search engines and AI-powered platforms.",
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
    <>
    <SeoGeo />
    <JsonLd data={serviceSchema} />
    </>
  )
}

export default page