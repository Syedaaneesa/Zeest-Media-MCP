import { Metadata } from 'next'
import PrivacyPolicy from './PrivacyPolicy'

export const metadata: Metadata = {
  title: "Privacy Policy | Zeest Media",

  description:
    "Read Zeest Media's Privacy Policy to learn how we collect, use, store, and protect your personal information and how you can manage your privacy.",

  alternates: {
    canonical: "https://zeestmedia.com/privacy-policy/",
    languages: {
      "en-US": "https://zeestmedia.com/privacy-policy/",
      "x-default": "https://zeestmedia.com/privacy-policy/",
    },
  },

  openGraph: {
    type: "website",
    title: "Privacy Policy | Zeest Media",
    description:
      "Learn how Zeest Media collects, uses, stores, and protects personal information.",
    url: "https://zeestmedia.com/privacy-policy/",
    siteName: "Zeest Media",
  },

  robots: {
    index: true,
    follow: true,
  },
};

const page = () => {
  return (
    <PrivacyPolicy />
  )
}

export default page