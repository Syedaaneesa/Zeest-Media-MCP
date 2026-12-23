
import JsonLd from '@/components/globals/JSONLD';
import OtherServicesClient from '@/components/OtherServicesClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title:
        "Web Development Services | Custom Websites, WordPress & Next.js - Zeest Media",

    description:
        "Zeest Media offers custom website development, WordPress, React.js, Next.js, e-commerce solutions, and landing page design services to help businesses grow online.",

    keywords: [
        "web development services",
        "custom website development",
        "WordPress development",
        "Next.js development",
    ],

    alternates: {
        canonical: "https://zeestmedia.com/website-design-and-development",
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
            "Web Development Services | Custom Websites, WordPress & Next.js - Zeest Media",

        description:
            "Zeest Media provides high-performance web development services including custom websites, React.js, Next.js, WordPress, e-commerce, and landing page solutions.",

        url: "https://zeestmedia.com/website-design-and-development",
        siteName: "Zeest Media",
        locale: "en_US",
        type: "website",

        images: [
            {
                url: "/website-images/Why-ZM.webp",
                width: 1200,
                height: 630,
                alt: "Zeest Media Other Services",
            },
        ],
    },

    twitter: {
        card: "summary_large_image",

        title:
            "Web Development Services | Custom Websites, WordPress & Next.js - Zeest Media",

        description:
            "Zeest Media provides high-performance web development services including custom websites, React.js, Next.js, WordPress, e-commerce, and landing page solutions.",

        creator: "@zeestmedia",
        images: ["/website-images/Why-ZM.webp"],
    },

    category: "business",
};



const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://zeestmedia.com/website-design-and-development/#service",
    name: "Website Design and Development",
    url: "https://zeestmedia.com/website-design-and-development/",
    provider: {
        "@id": "https://zeestmedia.com/#organization"
    },
    description:
        "Website design and development services provided by Zeest Media."
};


const page = () => {
    return (
        <div className="min-h-screen bg-white">

            <div className="min-h-[80vh] relative bg-[#0B163F] pt-32  flex flex-col items-center justify-center pb-14 overflow-hidden">

                <div className="max-w-4xl mx-auto px-6 text-center relative z-10">

                    <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6">
                        Website <span className="text-[#D34586]"> Design </span> and <span className="text-[#D34586]">Development</span>
                    </h1>
                    <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">
                        From WordPress blogs to full-stack React apps - we design, build, and launch web products that perform. Trusted by startups and enterprises worldwide.
                    </p>
                </div>
            </div>
            <OtherServicesClient />
            <JsonLd data={serviceSchema} />
        </div>
    )
}

export default page