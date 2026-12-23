"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Loader from "@/components/globals/Loader";
import ReportBuilder from "@/components/admin/report/ReportBuilder";

async function fetchPressReleaseBySlug(slug: string) {
  const res = await fetch(
    `https://zmnewswire.com/wp-json/wp/v2/press-release?slug=${slug}&_embed`, {
    cache: "no-store",
  }
  );

  if (!res.ok) return null;

  const data = await res.json();

  return data?.[0] || null;
}

export default function PressReportPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();

  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const slug = params?.slug;
    if (!slug) return;

    let cancelled = false;

    fetchPressReleaseBySlug(slug).then((data) => {
      if (cancelled) return;

      if (!data) {
        setNotFound(true);
      } else {
        setPost(data);
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [params?.slug]);

  if (loading) {
    return <Loader />;
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <h1 className="text-xl font-bold text-[#0B163F]">
          Press release not found
        </h1>
        <button
          onClick={() => router.push("/admin")}
          className="text-[#1676BF] underline text-sm"
        >
          Back to admin
        </button>
      </div>
    );
  }

  return <ReportBuilder post={post} slug={params.slug as string} />;
}
