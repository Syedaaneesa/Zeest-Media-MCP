import React from "react";
import BlogsClient from "./BlogsClient";
import { BookOpen } from "lucide-react";
import { Metadata } from "next";
import JsonLd from "@/components/globals/JSONLD";

type Props = {
  searchParams: Promise<{
    page?: string;
  }>;
};

export const metadata: Metadata = {
  title: "Zeest Media Blog | Digital Marketing Insights",

  description:
    "Explore the Zeest Media blog for expert insights, tips, and trends in digital marketing, SEO, branding, web design, and online growth strategies.",
  alternates: {
    canonical: "https://zeestmedia.com/blog/",
  },
};

async function getPosts(page: number) {
  const response = await fetch(
    `https://zmnewswire.com/wp-json/wp/v2/posts?_embed&per_page=12&page=${page}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch posts");
  }

  const totalPages = response.headers.get("X-WP-TotalPages");

  const posts = await response.json();

  return {
    posts,
    totalPages: Number(totalPages) || 1,
  };
}



export default async function Page({
  searchParams,
}: Props) {

  const params = await searchParams;

  const currentPage = Number(params.page || 1);

  const { posts, totalPages } =
    await getPosts(currentPage);


    const blogsPageSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": "https://zeestmedia.com/blog/#webpage",
  "url": "https://zeestmedia.com/blog/",
  "name": "Zeest Media Blog",
  "description": "Explore articles, insights, and guides about press release distribution, digital PR, SEO, GEO, content marketing, and online visibility.",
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
    "itemListElement": posts.map((post: any, index: number) => ({
      "@type": "ListItem",
      "position": index + 1,
      "url": `https://zeestmedia.com/${post.slug}/`,
      "name": post.title
    }))
  }
};

  return (
    <div className="min-h-screen pb-16">

      {/* Hero */}
      <div className="bg-[#0B163F] py-32 mb-12">
        <div className="max-w-7xl mx-auto px-6 text-center">

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6">
            <BookOpen className="w-4 h-4" />
            <span className="text-sm font-semibold">
              Insights & News
            </span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            Zeest Media <span className="text-primary">Blogs</span>
          </h1>

          <p className="text-white/60 text-xl max-w-2xl mx-auto">
            Stay updated with the latest in Press Release,
            GEO, media distribution, and digital
            marketing.
          </p>

        </div>
      </div>

      <BlogsClient
        posts={posts}
        currentPage={currentPage}
        totalPages={totalPages}
      />
      <JsonLd data={blogsPageSchema} />
    </div>
  );
}
