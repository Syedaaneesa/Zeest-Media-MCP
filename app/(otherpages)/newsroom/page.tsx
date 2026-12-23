
import { BookOpen } from "lucide-react";
import NewsRoomClient from "./NewsRoomClient";
import { Metadata } from "next";
import JsonLd from "@/components/globals/JSONLD";

type Props = {
  searchParams: Promise<{
    page?: string;
    search?: string;
    from?: string;   // new
    to?: string;     // new
  }>;
};

async function getPressReleases(
  page: number,
  search?: string,
  from?: string,
  to?: string
) {
  // Only ask for what you actually use
  const fields = [
    "id",
    "date",
    "slug",
    "link",
    "title",
    "excerpt",          // much smaller than content
    "featured_media",
    "acf",
    "company_logo_url", // the new field we added
    "_links",
    "_embedded",
  ].join(",");

  let url = `https://zmnewswire.com/wp-json/wp/v2/press-release?_embed&_fields=${fields}&per_page=12&page=${page}`;

  if (search?.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  if (from) url += `&after=${from}T00:00:00`;
  if (to) url += `&before=${to}T23:59:59`;

  try {
    const res = await fetch(url, {
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("WP API error:", res.status, res.statusText);
      return { posts: [], totalPages: 1 };
    }

    const totalPages = Number(res.headers.get("X-WP-TotalPages") || "1");
    const posts = await res.json();

    const enrichedPosts = posts.map((post: any) => {
      const featuredImage =
        post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null;

      return {
        ...post,
        acf_logo_url: post.company_logo_url || null,
        featured_image: featuredImage,
      };
    });

    return { posts: enrichedPosts, totalPages };
  } catch (error) {
    console.error("Failed to fetch press releases:", error);
    return { posts: [], totalPages: 1 };
  }
}


export const metadata: Metadata = {
  title:
    "Zeest Media Newsroom | PR, Media Distribution & Digital Marketing Updates",

  description:
    "Stay updated with the latest news, insights, and trends in PR, GEO, media distribution, and digital marketing with Zeest Media Newsroom.",

  keywords: [
    "PR news",
    "media distribution",
    "digital marketing updates",
    "GEO marketing",
    "press releases",
  ],

  alternates: {
    canonical: "https://zeestmedia.com/newsroom/",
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
      "Zeest Media Newsroom | PR, Media Distribution & Digital Marketing Updates",

    description:
      "Stay updated with the latest news, insights, and trends in PR, GEO, media distribution, and digital marketing with Zeest Media Newsroom.",

    url: "https://zeestmedia.com/newsroom/",
    siteName: "Zeest Media",
    locale: "en_US",
    type: "website",

    images: [
      {
        url: "https://zeestmedia.com/website-images/newsroom.webp",
        width: 1200,
        height: 630,
        alt: "Zeest Media Newsroom",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title:
      "Zeest Media Newsroom | PR, Media Distribution & Digital Marketing Updates",

    description:
      "Stay updated with the latest news, insights, and trends in PR, GEO, media distribution, and digital marketing with Zeest Media Newsroom.",

    creator: "@zeestmedia",

    images: [
      "https://zeestmedia.com/website-images/newsroom.webp",
    ],
  },

  category: "business",
};


export default async function Page({ searchParams }: Props) {
  const params = await searchParams;

  const currentPage = Number(params.page || 1);
  const searchQuery = params.search?.trim() || "";
  const fromDate = params.from || "";
  const toDate = params.to || "";

  const { posts, totalPages } = await getPressReleases(
    currentPage,
    searchQuery,
    fromDate,
    toDate
  );

  const pressReleasesPageSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://zeestmedia.com/newsroom/#webpage",
  "url": "https://zeestmedia.com/newsroom/",
  "name": "Press Releases | Zeest Media",
  "description": "Explore the latest press releases, company announcements, product launches, and industry news distributed through Zeest Media.",
  "isPartOf": {
    "@type": "WebSite",
    "@id": "https://zeestmedia.com/#website"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Zeest Media",
    "url": "https://zeestmedia.com/"
  },
  "inLanguage": "en-US",
  "mainEntity": {
    "@type": "ItemList",
    "itemListOrder": "https://schema.org/ItemListOrderDescending",
    "numberOfItems": posts.length,
    "itemListElement": posts.map((post: any, index: number) => ({
      "@type": "ListItem",
      "position": index + 1,
      "url": `https://zeestmedia.com/newsroom/${post.slug}/`,
      "name": post.title
    }))
  }
};


  return (
    <div className="min-h-screen">
      <div className="bg-[#0B163F] py-32 mb-10">
        {/* Hero Section unchanged */}
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6">
              <BookOpen className="w-4 h-4" />
              <span className="text-sm font-semibold">Insights & News</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
              Zeest Media <span className="text-primary">Newsroom</span>
            </h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto">
              Stay updated with the latest in Press Release, GEO, media distribution, and digital marketing.
            </p>
          </div>
        </div>
      </div>

      <NewsRoomClient
        posts={posts}
        currentPage={currentPage}
        totalPages={totalPages}
        searchQuery={searchQuery}
        fromDate={fromDate}
        toDate={toDate}
      />
      <JsonLd data={pressReleasesPageSchema} />
    </div>
  );
}