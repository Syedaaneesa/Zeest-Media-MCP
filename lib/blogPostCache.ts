// lib/blogPostCache.ts
export const revalidate = 600;

export async function getCachedBlogPosts() {
  const all: any[] = [];
  let page = 1;
  const maxPages = 50;

  while (true) {
    const res = await fetch(
      `https://zmnewswire.com/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=slug,modified,modified_gmt,title`,
      {
        cache: "no-store",
      }
    );

    if (!res.ok) break;

    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) break;

    all.push(...data);

    if (data.length < 100) break;
    page++;
    if (page > maxPages) break;
  }

  return all;
}