
// lib/sitemap-cache.ts

type PressRelease = {
  slug: string;
  modified: string;
};


export async function getCachedPressReleases(): Promise<PressRelease[]> {
  let page = 1;
  const maxPages = 50;
 const prData: PressRelease[] = []
  while (page <= maxPages) {
    const url =
      `https://zmnewswire.com/wp-json/wp/v2/press-release` +
      `?per_page=100&page=${page}&_fields=slug,modified,acf`;

    const res = await fetch(url, {
      next: {
        revalidate: 600,
        tags: ["press-releases"],
      },
    });

    if (!res.ok) {
      throw new Error(
        `Failed to fetch press releases for sitemap. Page: ${page}, Status: ${res.status}`
      );
    }

    const data: PressRelease[] = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      break;
    }
    prData.push(...data)
    if (data.length < 100) {
      break;
    }

    page++;
  }

  return prData;
}



// // lib/sitemap-cache.ts
// export const revalidate = 600;

// export async function getCachedPressReleases() {
//   const all: any[] = [];
//   let page = 1;
//   const maxPages = 50;

//   while (true) {
//     const res = await fetch(
//       `https://zmnewswire.com/wp-json/wp/v2/press-release?per_page=100&page=${page}&_fields=slug,modified,modified_gmt,title`,
//       {
//         next: {
//           revalidate: 600,        // 10 minutes
//           tags: ['press-releases'],
//         },
//         cache: 'force-cache',
//       }
//     );

//     if (!res.ok) break;

//     const data = await res.json();

//     if (!Array.isArray(data) || data.length === 0) break;

//     all.push(...data);

//     if (data.length < 100) break;
//     page++;
//     if (page > maxPages) break;
//   }

//   return all;
// }