"use client";

// Entry point for generating/editing a press-release report: pick a
// published press release, then continue into the builder at
// /admin/press-report/[slug]. This is the only /admin screen the "sales"
// role can reach (see app/admin/layout.tsx), so it doubles as their whole
// admin experience - a super-admin gets here too, from the "Press Reports"
// sidebar link.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { ArrowRight, FileText, Loader2, Search } from "lucide-react";

type PressReleasePost = {
  id: number;
  slug: string;
  date: string;
  title: { rendered: string };
  _embedded?: {
    author?: { name: string }[];
  };
};

function stripHtml(html?: string) {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "").trim();
}

async function fetchPressReleases(page: number, search: string) {
  let url = `https://zmnewswire.com/wp-json/wp/v2/press-release?_embed&per_page=12&page=${page}`;

  if (search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }

  const res = await fetch(url, {
  cache: "no-store",
});

  if (!res.ok) return { posts: [], totalPages: 1 };

  const totalPages = Number(res.headers.get("X-WP-TotalPages") || "1");
  const posts = await res.json();

  return { posts: posts as PressReleasePost[], totalPages };
}

export default function PressReportListPage() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<PressReleasePost[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounced so every keystroke doesn't refetch the whole list.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const timeout = setTimeout(() => {
      fetchPressReleases(page, search)
        .then(({ posts, totalPages }) => {
          if (cancelled) return;
          setPosts(posts);
          setTotalPages(totalPages || 1);
        })
        .catch((err) => {
          if (cancelled) return;
          console.error(err);
          setError("Couldn't load press releases. Please try again.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [page, search]);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <h1 className="text-lg font-bold text-[#0B163F]">Press Reports</h1>
          <p className="text-xs text-gray-400">
            Pick a press release to generate or edit its distribution report.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search press releases by title..."
            className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D34586]/20 focus:border-[#D34586]"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 text-[#1676BF] animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              No press releases found.
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {posts.map((post) => {
                const title = stripHtml(post.title?.rendered) || "Untitled";
                let dateLabel = "";
                try {
                  dateLabel = post.date
                    ? format(new Date(post.date), "MMM d, yyyy")
                    : "";
                } catch {
                  dateLabel = "";
                }

                return (
                  <button
                    key={post.id}
                    onClick={() => router.push(`/admin/press-report/${post.slug}`)}
                    className="w-full flex items-center gap-4 px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#1676BF]/10 text-[#1676BF] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#0B163F] truncate">
                        {title}
                      </p>
                      <p className="text-xs text-gray-400">
                        {post._embedded?.author?.[0]?.name || "-"}
                        {dateLabel ? ` · ${dateLabel}` : ""}
                      </p>
                    </div>
                    <span className="flex items-center gap-1 text-sm font-semibold text-[#D34586] shrink-0">
                      Build Report <ArrowRight className="w-4 h-4" />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-white border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
