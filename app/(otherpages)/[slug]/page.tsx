import { Metadata } from "next";
import BlogPost from "./BlogComponent";
import JsonLd from "@/components/globals/JSONLD";

type Props = {
  params: {
    slug: string;
  };
};

// 🔥 Fetch single post (server-side)
async function getPost(slug: string) {
  const res = await fetch(
    `https://zmnewswire.com/wp-json/wp/v2/posts?slug=${slug}&_embed`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Failed to fetch post");

  const data = await res.json();
  if (!data.length) return null;

  return data[0];
}

// 🔥 Fetch related posts
async function getRelatedPosts(slug: string) {
  const res = await fetch(
    `https://zmnewswire.com/wp-json/wp/v2/posts?_embed&per_page=6`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) return [];

  const data = await res.json();

  return data
    .filter((p: any) => p.slug !== slug)
    .slice(0, 3);
}

export async function generateMetadata(
  { params }: Props
): Promise<Metadata> {
  const { slug } = await params;

  const post = await getPost(slug);

  if (!post) {
    return {
      title: "Post Not Found",
      description: "The requested blog post does not exist.",
    };
  }

  const title =
    post?.yoast_head_json?.title ||
    post?.title?.rendered ||
    "Zeest Media";

  const description =
    post?.yoast_head_json?.og_description?.slice(0, 160) ||
    post?.excerpt?.rendered?.replace(/<[^>]*>/g, "").slice(0, 160) ||
    "Read the latest blog from Zeest Media.";

  const featuredImage =
    post?.yoast_head_json?.og_image?.[0]?.url ||
    post?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
    "https://zeestmedia.com/website-images/newsroom.webp";

  return {
    title,
    description,

    keywords: [
      title,
      "Blog",
      "News",
      "Zeest Media",
    ],

    alternates: {
      canonical: `https://zeestmedia.com/${slug}`,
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

    openGraph: {
      type: "article",
      url: `https://zeestmedia.com/${slug}`,
      siteName: "Zeest Media",
      locale: "en_US",

      title,
      description,

      images: [
        {
          url: featuredImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [featuredImage],
    },
  };
}

export default async function Page({ params }: Props) {

  const { slug } = await params;

  const post = await getPost(slug);
  const relatedPosts = await getRelatedPosts(slug);

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1>Post Not Found</h1>
      </div>
    );
  }

  const blogPostSchema = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": `https://zeestmedia.com/${post.slug}/`
  },
  "headline": post.title,
  "description": post.excerpt,
  "image": post.featuredImage
    ? [post.featuredImage]
    : undefined,
  "datePublished": post.datePublished,
  "dateModified": post.dateModified || post.datePublished,
  "author": {
    "@type": "Person",
    "name": post.authorName
  },
  "publisher": {
    "@type": "Organization",
    "name": "Zeest Media",
    "url": "https://zeestmedia.com/"
  },
  "articleSection": post.category || "Blog",
  "inLanguage": "en-US",
  "isAccessibleForFree": true
};

  return (
    <>
      <BlogPost post={post} relatedPosts={relatedPosts} />
      <JsonLd data={blogPostSchema} />
    </>
  );
}