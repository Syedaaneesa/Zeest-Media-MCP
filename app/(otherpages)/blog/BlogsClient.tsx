"use client";

import { motion } from "framer-motion";

import {
  Calendar,
  User,
  ArrowRight,
  BookOpen,
} from "lucide-react";

import { format } from "date-fns";
import { stripHtml } from "string-strip-html";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export type PostType = {
  id: number;
  date: string;
  slug: string;

  title: {
    rendered: string;
  };

  excerpt: {
    rendered: string;
  };

  _embedded?: {
    author?: {
      name: string;
    }[];

    "wp:featuredmedia"?: {
      source_url: string;
    }[];
  };
};

export default function BlogsClient({
  posts,
  currentPage,
  totalPages,
}: {
  posts: PostType[];
  currentPage: number;
  totalPages: number;
}) {

  return (
    <div className="min-h-screen pb-16">

      <div className="max-w-7xl mx-auto px-6">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

          {posts.length && posts.map((post, index) => {

            const featuredImage =
              post?._embedded?.[
                "wp:featuredmedia"
              ]?.[0]?.source_url;

            const author =
              post?._embedded?.author?.[0]
                ?.name || "Zeest Media";


            const cleanExcerpt = (html: string, maxLength = 120): string => {
              if (!html) return "";

              const stripped = stripHtml(html).result.trim();

              if (stripped.length > maxLength) {
                return stripped.slice(0, maxLength).trim() + "...";
              }

              return stripped;
            };
            const excerpt = cleanExcerpt(post.excerpt?.rendered);

            const date = format(
              new Date(post.date),
              "MMM d, yyyy"
            );

            return (
              <motion.div
                key={post.id}
                initial={{
                  opacity: 0,
                  y: 20,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  delay: index * 0.05,
                }}
              >

                <a
                  href={`/${post.slug}`}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col h-full"
                >

                  {/* Image */}
                  <div className="relative h-48 bg-linear-to-br from-[#0B163F] to-[#1676BF] overflow-hidden">

                    {featuredImage ? (
                      <img
                        src={featuredImage}
                        alt={stripHtml(
                          post.title.rendered
                        ).result}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-white/30" />
                      </div>
                    )}

                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">

                    <h2
                      className="text-lg font-bold text-[#0B163F] mb-3 line-clamp-2 group-hover:text-[#D34586]"
                      dangerouslySetInnerHTML={{
                        __html:
                          post.title.rendered,
                      }}
                    />

                    <p className="text-gray-500 text-sm mb-4 flex-1">
                      {excerpt}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">

                      <div className="flex items-center gap-3 text-xs text-gray-400">

                        <div className="flex items-center gap-1">
                          <img src="/logo/rocket-logo.png" alt="Zeest Media Logo" className="w-4 h-4 object-contain" />
                          <span>{author}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{date}</span>
                        </div>

                      </div>

                      <div className="flex items-center gap-1 text-[#D34586] text-xs font-semibold">
                        Read
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>

                    </div>
                  </div>
                </a>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="my-10 flex justify-center">

          <Pagination>
            <PaginationContent>

              {/* Previous */}
              <PaginationItem>
                <PaginationPrevious
                  href={
                    currentPage > 1
                      ? `/blog?page=${currentPage - 1}`
                      : "#"
                  }
                  className={
                    currentPage === 1
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>

              {/* Pages */}
              {Array.from(
                { length: totalPages },
                (_, i) => i + 1
              )
                .filter(
                  (p) =>
                    p === 1 ||
                    p === totalPages ||
                    (p >= currentPage - 2 &&
                      p <= currentPage + 2)
                )
                .map((p) => (
                  <PaginationItem key={p}>
                    <PaginationLink
                      href={`/blog?page=${p}`}
                      isActive={
                        p === currentPage
                      }
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ))}

              {/* Next */}
              <PaginationItem>
                <PaginationNext
                  href={
                    currentPage < totalPages
                      ? `/blog?page=${currentPage + 1}`
                      : "#"
                  }
                  className={
                    currentPage === totalPages
                      ? "pointer-events-none opacity-50"
                      : ""
                  }
                />
              </PaginationItem>

            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
