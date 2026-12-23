import { Metadata } from 'next';
import { Sparkles } from 'lucide-react';
import CryptoPricingComponent from './CryptoPricingComponent';
import CryptoHero from '@/components/crypto/CryptoHero';
import CryptoStats from '@/components/crypto/CryptoStats';
import CryptoMediaOutlets from '@/components/crypto/CryptoMediaOutlets';
import CryptoServices from '@/components/crypto/CryptoServices';
import CryptoIndustries from '@/components/crypto/CryptoIndustries';
import CryptoHowItWorks from '@/components/crypto/CryptoHowItWorks';
import CryptoWhyChoose from '@/components/crypto/CryptoWhyChoose';
import CryptoComparison from '@/components/crypto/CryptoComparison';
import CryptoSuccessStories from '@/components/crypto/CryptoSuccessStories';
import CryptoFAQ from '@/components/crypto/CryptoFAQ';
import CTASection from '@/components/home/CTASection';
import CryptoCTA1 from '@/components/crypto/CryptoCTA1';
import CryptoCTA2 from '@/components/crypto/CryptoCTA2';
import CryptoCTA3 from '@/components/crypto/CryptoCTA3';
import JsonLd from '@/components/globals/JSONLD';


export const metadata: Metadata = {
  title: "ZM Crypto Packages & Pricing | Crypto Marketing & PR",
  description:
    "Explore ZM Crypto's affordable crypto marketing and PR packages. Promote your blockchain, Web3, DeFi, NFT, GameFi, or crypto project with tailored distribution solutions.",
  keywords: [
    "ZM Crypto",
    "crypto PR packages",
    "crypto marketing",
    "blockchain marketing",
    "Web3 marketing",
    "DeFi promotion",
    "NFT marketing",
    "crypto press release",
    "crypto advertising",
    "crypto pricing",
  ],

  alternates: {
    canonical: "https://zeestmedia.com/zm-crypto/",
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
    title: "ZM Crypto Packages & Pricing",

    description:
      "Choose the right crypto marketing package for your blockchain or Web3 project. Transparent pricing, premium exposure, and global reach with ZM Crypto.",

    url: "https://zeestmedia.com/zm-crypto/",
    siteName: "Zeest Media",
    locale: "en_US",
    type: "website",

    images: [
      {
        url: "/website-images/zm-crypto-banner.webp",
        width: 1200,
        height: 630,
        alt: "ZM Crypto Packages",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "ZM Crypto Packages & Pricing",

    description:
      "Discover flexible crypto marketing and PR packages designed for blockchain, Web3, DeFi, NFT, and crypto startups.",

    creator: "@zeestmedia",
    images: ["/website-images/zm-crypto-banner.webp"],
  },

  category: "business",
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": "https://zeestmedia.com/zm-crypto/#service",
  "name": "Crypto Press Release Distribution",
  "serviceType": "Cryptocurrency and Blockchain Press Release Distribution",
  "url": "https://zeestmedia.com/zm-crypto/",
  "description": "Zeest Media provides cryptocurrency and blockchain press release distribution services to help crypto projects, Web3 companies, blockchain businesses, and fintech brands share announcements and increase media visibility.",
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
    <div className="min-h-screen">
      <CryptoHero />
      <CryptoPricingComponent />
      <CryptoStats />
      <CryptoMediaOutlets />
      <CryptoCTA1 />
      <CryptoServices />
      <CryptoHowItWorks />
      <CryptoCTA2 />
      <CryptoIndustries />
      <CryptoWhyChoose />
      <CryptoComparison />
      <CryptoCTA3 />
      <CryptoFAQ />
      <JsonLd data={serviceSchema} />
    </div>
  )
}

export default page