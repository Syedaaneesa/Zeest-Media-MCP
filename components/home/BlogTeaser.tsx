"use client";

import { motion } from "framer-motion";
import { Calendar, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { stripHtml } from "string-strip-html";
import { format } from "date-fns";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import Loader from "../globals/Loader";

export default function NewsRoomTeaser() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadPosts() {
      try {
        const params = new URLSearchParams({
          _embed: "1",
          per_page: "12",
          page: "1",
          // Only request the fields we actually need
          _fields: [
            "id",
            "date",
            "slug",
            "title",
            "excerpt",
            "content",
            "company_logo_url",
            "_embedded",
          ].join(","),
        });

        const res = await fetch(
          `https://zmnewswire.com/wp-json/wp/v2/press-release?${params}`,
          {
            cache: "no-store",
          }
        );

        if (!res.ok) {
          throw new Error(`Failed to fetch posts: ${res.status}`);
        }

        const data = await res.json();

        if (!mounted) return;

        // Simple enrichment – no extra media calls
        const enrichedPosts = data.map((post: any) => ({
          ...post,
          featured_image:
            post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || null,
          acf_logo_url: post.company_logo_url || null,
        }));

        setPosts(enrichedPosts);
      } catch (error) {
        console.error("Error fetching press releases:", error);
        if (mounted) setPosts([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadPosts();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="pt-24 pb-12 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1676BF]/10 text-[#1676BF] mb-6">
              <BookOpen className="w-4 h-4" />
              <span className="text-sm font-semibold">Latest News</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-[#0B163F] mb-4">
              From Our Newsroom
            </h2>
            <p className="text-xl text-gray-600 max-w-xl">
              Stay updated with the latest press releases, insights, and news
              from Zeest Media.
            </p>
          </div>
          <a href="/newsroom/">
            <Button
              variant="outline"
              className="border-[#0B163F]/20 text-[#0B163F] hover:bg-[#0B163F] hover:text-white group"
            >
              View All News
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </a>
        </motion.div>

        <div className="flex gap-8 relative">
          {loading && <Loader />}

          {posts.length > 0 && (
            <Swiper
              modules={[Navigation, Pagination, Autoplay]}
              spaceBetween={20}
              slidesPerView={3}
              navigation
              pagination={{ clickable: true }}
              autoplay={{ delay: 3000 }}
              loop
              breakpoints={{
                0: { slidesPerView: 1, spaceBetween: 16 },
                640: { slidesPerView: 1, spaceBetween: 20 },
                768: { slidesPerView: 2, spaceBetween: 24 },
                1024: { slidesPerView: 3, spaceBetween: 30 },
              }}
              className="testimonial-swiper h-full rounded-lg"
            >
              {posts.map((post: any) => {
                const featuredImage =
                  post.featured_image ||
                  post.acf_logo_url ||
                  "/logo/rocket-logo.png";

                const author =
                  post._embedded?.author?.[0]?.name || "Zeest Media";

                const excerpt = stripHtml(
                  post.excerpt?.rendered || post.content?.rendered || ""
                )
                  .result.slice(0, 140)
                  .trim();

                const date = post.date
                  ? format(new Date(post.date), "MMM d, yyyy")
                  : "";

                return (
                  <SwiperSlide className="flex justify-center" key={post.id}>
                    <div>
                      <a
                        href={`/newsroom/${post.slug}/`}
                        className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 group flex flex-col h-full"
                      >
                        {/* Image */}
                        <div className="relative h-48 overflow-hidden bg-gray-200">
                          {featuredImage ? (
                            <img
                              src={featuredImage}
                              alt={stripHtml(post.title.rendered).result}
                              className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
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
                              __html: post.title.rendered,
                            }}
                          />

                          <p className="text-gray-500 text-sm mb-4 flex-1">
                            {excerpt}
                          </p>

                          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-3 text-xs text-gray-400">
                              <div className="flex items-center gap-1">
                                <img
                                  src="/logo/rocket-logo.png"
                                  alt="Zeest Media Logo"
                                  className="w-4 h-4 object-contain"
                                />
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
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          )}
        </div>
      </div>
    </section>
  );
}
