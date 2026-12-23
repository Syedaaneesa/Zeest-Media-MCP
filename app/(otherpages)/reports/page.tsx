import Reports from "./Reports";
import { Metadata } from "next";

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
    canonical: "https://zeestmedia.com/reports",
    languages: {
      "en-US": "/reports",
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
};
const page = () => {
  return <Reports />;
};

export default page;