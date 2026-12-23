import { Metadata } from 'next';
import Pricing from './PressReleaseComponent'
import { Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: "Press Release Distribution Services - Zeest Media",

  description:
    "Boost brand visibility with Zeest Media's press release distribution services. Get your story published on 650+ major news sites and reach a global audience.",

  keywords: [
    "press release distribution",
    "PR distribution services",
    "news distribution services",
    "digital PR services",
  ],

  alternates: {
    canonical:
      "https://zeestmedia.com/zm-newswire/",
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
    title: "Press Release Distribution Services - Zeest Media",

    description:
      "Boost brand visibility with Zeest Media's press release distribution services. Get your story published on 650+ major news sites and reach a global audience.",

    url: "https://zeestmedia.com/zm-newswire/",
    siteName: "Zeest Media",
    locale: "en_US",
    type: "website",

    images: [
      {
        url: "/website-images/PR-Distribution-img.webp",
        width: 1200,
        height: 630,
        alt: "Press Release Distribution Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Press Release Distribution Services - Zeest Media",

    description:
      "Boost brand visibility with Zeest Media's press release distribution services. Get your story published on 650+ major news sites and reach a global audience.",

    creator: "@zeestmedia",
    images: ["//website-images/PR-Distribution-img.webp"],
  },

  category: "business",
};

const page = () => {
  return (
    <div className="min-h-screen">

      <div className="bg-[#0B163F] pt-32 pb-10">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6 border border-[#D34586]/30">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-semibold">ZM Newswire</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-[1.1]">
            Choose Your  <span className="text-[#D34586]">Distribution Package</span>
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto">
            No hidden fees. Cancel anytime. Get started with a package that fits your needs.
          </p>

        </div>
      </div>

      <Pricing />

    </div>
  )
}

export default page