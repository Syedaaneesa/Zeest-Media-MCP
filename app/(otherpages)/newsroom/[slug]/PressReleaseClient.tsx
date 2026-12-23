"use client";


import PressContent from "@/components/dashboard/PressContent";

type ReportInfo = {
  sourceFileUrl: string | null;
  sourceFileName: string | null;
} | null;

type Props = {
  post: any;
  recentPressReleases: any[];
  reportInfo?: ReportInfo;
};

export default function PressReleaseClient({
  post,
  recentPressReleases,
  reportInfo = null,
}: Props) {


  if (!post) {
    return (
      <div className="text-center py-20 min-h-screen flex flex-col items-center justify-center">
        <h1 className="text-3xl font-bold mb-4">
          Press Release Not Found
        </h1>

        <p className="text-gray-500">
          The press release you are looking for
          does not exist or has been removed.
        </p>
      </div>
    );
  }

  const pressRelease = {
    id: post.id,

    title:
      post?.title?.rendered || "",

    slug: post?.slug || "",

    content:
      post?.content?.rendered || "",

    summary:
      post?.excerpt?.rendered
        ?.replace(/<[^>]*>/g, "")
        ?.trim() || "",

    created_at:
      post?.date || "",

    featured_image:
      post?._embedded?.[
        "wp:featuredmedia"
      ]?.[0]?.source_url || "",

    acf_logo_url: post?.acf_logo_url || "",

    company_name:
      post?._embedded?.author?.[0]
        ?.name || "Zeest Media",

    source: "wordpress",
  };

  return (
    <div className="min-h-screen mt-20  px-6 max-w-6xl mx-auto ">

      <PressContent
        pressRelease={pressRelease}
        error={null}
        reportInfo={reportInfo}
      />

      {recentPressReleases?.length > 0 && (
  <div className="mt-16 border-t py-10">
    <h2 className="text-xl font-bold text-[#0B163F] mb-6">
      Recent Press Releases
    </h2>

    <div className="grid md:grid-cols-2 gap-6">
      {recentPressReleases.map((item: any) => {
        const image =
          item?.featured_image ||
          item?.acf_logo_url ||
          "https://zeestmedia.com/website-images/newsroom.webp";

        return (
          <a
            key={item.id}
            href={`/newsroom/${item.slug}`}
            className="flex gap-4 border rounded-lg p-4 hover:shadow-md transition"
          >
            <img
              src={image}
              className="w-20 h-20 object-cover rounded"
              alt={item.title?.rendered}
            />

            <div>
              <h3 className="font-semibold text-[#0B163F] line-clamp-2" dangerouslySetInnerHTML={{ __html: item.title?.rendered }} />

              <p className="text-xs text-gray-500 mt-1">
                {new Date(item.date).toDateString()}
              </p>
            </div>
          </a>
        );
      })}
    </div>
  </div>
)}

    </div>
  );
}