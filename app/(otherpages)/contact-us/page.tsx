import { Suspense } from 'react'
import ContactUs from '@/components/contact/ContactUs'
import { Metadata } from 'next';
import Loader from '@/components/globals/Loader';

export const metadata: Metadata = {
  title: "Contact Zeest Media | Let's Grow Together",

  description:
    "Connect with our advisors using WhatsApp support or send us an email at info@zeestmedia.com. You can use the contact form to send inquiries.",

  keywords: [
    "contact Zeest Media",
    "digital marketing support",
    "PR consultation",
    "business inquiries",
  ],

  alternates: {
    canonical: "https://zeestmedia.com/contact-us/",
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
    title: "Contact Zeest Media | Let's Grow Together",

    description:
      "Connect with our advisors using WhatsApp support or send us an email at info@zeestmedia.com. You can use the contact form to send inquiries.",

    url: "https://zeestmedia.com/contact-us/",
    siteName: "Zeest Media",
    locale: "en_US",
    type: "website",

    images: [
      {
        url: "/website-images/small-logo.webp",
        width: 1200,
        height: 630,
        alt: "Contact Zeest Media",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Contact Zeest Media | Let's Grow Together",

    description:
      "Connect with our advisors using WhatsApp support or send us an email at info@zeestmedia.com. You can use the contact form to send inquiries.",

    creator: "@zeestmedia",
    images: ["/website-images/small-logo.webp"],
  },

  category: "business",
};

const page = () => {
  return (
    <Suspense fallback={<Loader />}>
      <ContactUs />
    </Suspense>
  )
}

export default page