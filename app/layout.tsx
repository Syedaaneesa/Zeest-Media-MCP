import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/context/Cart";
import Script from "next/script";
import JsonLd from "@/components/globals/JSONLD";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://zeestmedia.com"),

  title: {
    default: "Zeest Media",
    template: "%s | Zeest Media",
  },

  description:
    "Zeest Media is a modern digital media platform delivering news, stories, and insights from Pakistan and around the world.",

  keywords: [
    "Zeest Media",
    "Pakistan news",
    "breaking news",
    "digital media",
    "latest news Pakistan",
    "Karachi news",
    "world news",
  ],

  authors: [
    {
      name: "Zeest Media",
      url: "https://zeestmedia.com",
    },
  ],

  creator: "Zeest Media",
  publisher: "Zeest Media",

  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
    },
  },

  openGraph: {
    type: "website",
    locale: "en-US",
    url: "https://zeestmedia.com",
    siteName: "Zeest Media",
    title: "Zeest Media - Latest News & Insights",
    description:
      "Stay updated with the latest news, stories, and insights from Pakistan and around the world.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Zeest Media Preview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Zeest Media",
    description:
      "Latest news, stories, and insights from Pakistan and the world.",
    images: ["/og-image.jpg"],
    creator: "@zeestmedia",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  verification: {
    google: "eEfVceyBgJ8rhrpanDF2OUSie2m6xWrMsaEUZ7gaKsc",
  },

  other: {
    "geo.region": "US",
    "geo.placename": "United States",
    "format-detection": "telephone=no",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://zeestmedia.com/#organization",
  name: "Zeest Media",
  url: "https://zeestmedia.com/",
  description:
    "Zeest Media provides press release distribution, digital PR, SEO and GEO optimization, content marketing, and website design and development.",
  email: "info@zeestmedia.com",
  sameAs: [
    "https://www.linkedin.com/company/zeest-media/"
  ]
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://zeestmedia.com/#website",
  url: "https://zeestmedia.com/",
  name: "Zeest Media",
  publisher: {
    "@id": "https://zeestmedia.com/#organization"
  },
  inLanguage: "en-US"
};



export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <TooltipProvider>

          <AuthProvider>
            <CartProvider>
              {children}

              {/* Google tag */}
              <Script
                src="https://www.googletagmanager.com/gtag/js?id=G-BPLVP6PE45"
                strategy="afterInteractive"
              />

              <Script src="https://analytics.ahrefs.com/analytics.js" data-key="WN8kNPZyAN+IloCV2EePRw" async />

              <Script id="google-analytics" strategy="afterInteractive">
                {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-BPLVP6PE45');
          `}
              </Script>
              <Toaster position="bottom-left" />
            </CartProvider>
          </AuthProvider>

        </TooltipProvider>
      </body>
    </html>
  );
}
