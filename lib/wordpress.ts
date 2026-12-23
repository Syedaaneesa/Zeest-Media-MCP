
import "server-only";
import { Agent, fetch as undiciFetch } from "undici";

const dispatcher = new Agent({
  connect: {
    rejectUnauthorized: false,
  },
});

const WP_API =
  "https://zmnewswire.com/wp-json/wp/v2";

export async function wpFetch(path: string) {
  const url = new URL(path, `${WP_API}/`);

  if (url.hostname !== "dev.zeestmedia.com") {
    throw new Error("Invalid WordPress API host");
  }

  return undiciFetch(url, {
    dispatcher,
    headers: {
      Accept: "application/json",
    },
  });
}
