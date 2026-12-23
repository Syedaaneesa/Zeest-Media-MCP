
import { Metadata } from "next";
import PressReleaseClient from "./PressReleaseClient";
import { readStoredReport } from "@/lib/reportStorage";
import JsonLd from "@/components/globals/JSONLD";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};


function enrichPost(post: any) {
  if (!post) return null;

  const featuredImage =
    post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
    post.company_logo_url ||
    "https://zeestmedia.com/website-images/newsroom.webp";

  return {
    ...post,
    acf_logo_url: post.company_logo_url || null,
    featured_image: featuredImage,
  };
}

async function getPressRelease(slug: string) {
  try {
    const res = await fetch(
      `https://zmnewswire.com/wp-json/wp/v2/press-release?slug=${slug}`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) return null;

    const data = await res.json();
    const post = data?.[0];

    if (!post) return null;

    return enrichPost(post);
  } catch (error) {
    console.error("Failed to fetch press release:", error);
    return null;
  }
}

async function getRecentPressReleases(currentId: number) {
  try {
    // Only request the fields we actually need
    const fields = [
      "id",
      "date",
      "slug",
      "link",
      "title",
      "excerpt",
      "featured_media",
      "company_logo_url",
      "acf",
      "_embedded",
    ].join(",");

    const res = await fetch(
      `https://zmnewswire.com/wp-json/wp/v2/press-release?_fields=${fields}&per_page=5`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) return [];

    const data = await res.json();

    return data
      .filter((p: any) => p.id !== currentId)
      .slice(0, 4)
      .map(enrichPost);
  } catch (error) {
    console.error("Failed to fetch recent press releases:", error);
    return [];
  }
}

// ---------- Metadata ----------

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const post = await getPressRelease(slug);

  if (!post) {
    return {
      title: "Press Release Not Found",
      description: "The requested press release does not exist.",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const title = post?.title?.rendered || "Zeest Media Press Release";

  const description =
    post?.yoast_head_json?.og_description?.slice(0, 160) ||
    post?.excerpt?.rendered?.replace(/<[^>]+>/g, "").slice(0, 160) ||
    "Latest press release from Zeest Media.";

  const featuredImage =
    post?.featured_image ||
    "https://zeestmedia.com/website-images/newsroom.webp";

  // Index only when explicitly enabled in WordPress ACF.

  return {
    title,
    description,
    keywords: [title, "Press Release", "Content Marketing", "Zeest Media"].filter(Boolean),
    other: {
      "geo.region": "US",
      "geo.placename": "United States",
      "geo.position": "39.8283;-98.5795",
      ICBM: "39.8283, -98.5795",
      "format-detection": "telephone=no",
    },
    alternates: {
      canonical: `https://zeestmedia.com/newsroom/${slug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title,
      description,
      url: `https://zeestmedia.com/newsroom/${slug}`,
      siteName: "Zeest Media",
      type: "article",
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

// ---------- Page ----------


export default async function Page({ params }: Props) {
  const { slug } = await params;

  const post = await getPressRelease(slug);


  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Press Release Not Found</h1>
      </div>
    );
  }

  // Run these in parallel
  const [recentPressReleases, storedReport] = await Promise.all([
    getRecentPressReleases(post.id),
    readStoredReport(slug),
  ]);

  const reportInfo =
    storedReport && storedReport.rows?.length
      ? {
        sourceFileUrl: storedReport.sourceFileUrl || null,
        sourceFileName: storedReport.sourceFileName || null,
      }
      : null;



  const pressReleaseSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://zeestmedia.com/newsroom/${post.slug}/`
    },
    "headline": post.title,
    "description": post.excerpt,
    "image": post.featuredImage
      ? [post.featuredImage]
      : undefined,
    "datePublished": post.datePublished,
    "dateModified": post.dateModified || post.datePublished,
    "author": {
      "@type": "Organization",
      "name": post.authorName || "Press Release Contributor"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Zeest Media",
      "url": "https://zeestmedia.com/"
    },
    "articleSection": "Press Releases",
    "isAccessibleForFree": true
  };

  return (
    <>
      <PressReleaseClient
        post={post}
        recentPressReleases={recentPressReleases}
        reportInfo={reportInfo}
      />
      <JsonLd data={pressReleaseSchema} />
    </>
  );
}



// import { Metadata } from "next";
// import PressReleaseClient from "./PressReleaseClient";
// import { readStoredReport } from "@/lib/reportStorage";

// type Props = {
//   params: Promise<{
//     slug: string;
//   }>;
// };

// // ---------- Helpers ----------

// function enrichPost(post: any) {
//   if (!post) return null;

//   const featuredImage =
//     post._embedded?.["wp:featuredmedia"]?.[0]?.source_url ||
//     post.company_logo_url ||
//     "https://zeestmedia.com/website-images/newsroom.webp";

//   return {
//     ...post,
//     acf_logo_url: post.company_logo_url || null,
//     featured_image: featuredImage,
//   };
// }

// async function getPressRelease(slug: string) {
//   try {
//     const res = await fetch(
//       `https://zmnewswire.com/wp-json/wp/v2/press-release?slug=${slug}`,
//       {
//         cache: "no-store",
//       }
//     );

//     if (!res.ok) return null;

//     const data = await res.json();
//     const post = data?.[0];

//     if (!post) return null;

//     return enrichPost(post);
//   } catch (error) {
//     console.error("Failed to fetch press release:", error);
//     return null;
//   }
// }

// async function getRecentPressReleases(currentId: number) {
//   try {
//     // Only request the fields we actually need
//     const fields = [
//       "id",
//       "date",
//       "slug",
//       "link",
//       "title",
//       "excerpt",
//       "featured_media",
//       "company_logo_url",
//       "_embedded",
//     ].join(",");

//     const res = await fetch(
//       `https://zmnewswire.com/wp-json/wp/v2/press-release?_fields=${fields}&per_page=5`,
//       {
//         cache: "no-store",
//       }
//     );

//     if (!res.ok) return [];

//     const data = await res.json();

//     return data
//       .filter((p: any) => p.id !== currentId)
//       .slice(0, 4)
//       .map(enrichPost);
//   } catch (error) {
//     console.error("Failed to fetch recent press releases:", error);
//     return [];
//   }
// }

// // ---------- Metadata ----------

// export async function generateMetadata({
//   params,
// }: Props): Promise<Metadata> {
//   const { slug } = await params;

//   const post = await getPressRelease(slug);

//   if (!post) {
//     return {
//       title: "Press Release Not Found",
//       description: "The requested press release does not exist.",
//     };
//   }

//   const title = post?.title?.rendered || "Zeest Media Press Release";

//   const description =
//     post?.yoast_head_json?.og_description?.slice(0, 160) ||
//     post?.excerpt?.rendered?.replace(/<[^>]+>/g, "").slice(0, 160) ||
//     "Latest press release from Zeest Media.";

//   const featuredImage =
//     post?.featured_image ||
//     "https://zeestmedia.com/website-images/newsroom.webp";

//   return {
//     title,
//     description,
//     keywords: [title, "Press Release", "Content Marketing", "Zeest Media"].filter(Boolean),
//     other: {
//       "geo.region": "US",
//       "geo.placename": "United States",
//       "geo.position": "39.8283;-98.5795",
//       ICBM: "39.8283, -98.5795",
//       "format-detection": "telephone=no",
//     },
//     alternates: {
//       canonical: `https://zeestmedia.com/newsroom/${slug}`,
//     },
//     robots: {
//       index: true,
//       follow: true,
//     },
//     openGraph: {
//       title,
//       description,
//       url: `https://zeestmedia.com/newsroom/${slug}`,
//       siteName: "Zeest Media",
//       type: "article",
//       images: [
//         {
//           url: featuredImage,
//           width: 1200,
//           height: 630,
//           alt: title,
//         },
//       ],
//     },
//     twitter: {
//       card: "summary_large_image",
//       title,
//       description,
//       images: [featuredImage],
//     },
//   };
// }

// // ---------- Page ----------

// export default async function Page({ params }: Props) {
//   const { slug } = await params;

//   const post = await getPressRelease(slug);

//   if (!post) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <h1 className="text-2xl font-bold">Press Release Not Found</h1>
//       </div>
//     );
//   }

//   // Run these in parallel
//   const [recentPressReleases, storedReport] = await Promise.all([
//     getRecentPressReleases(post.id),
//     readStoredReport(slug),
//   ]);

//   const reportInfo =
//     storedReport && storedReport.rows?.length
//       ? {
//         sourceFileUrl: storedReport.sourceFileUrl || null,
//         sourceFileName: storedReport.sourceFileName || null,
//       }
//       : null;

//   return (
//     <PressReleaseClient
//       post={post}
//       recentPressReleases={recentPressReleases}
//       reportInfo={reportInfo}
//     />
//   );
// }