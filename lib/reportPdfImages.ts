// Resolves a stored image reference (a local "/upload/..." path, a known
// local asset path, or an external URL such as the Google favicon fallback)
// into raw bytes the PDF renderer can embed.
//
// react-pdf can only embed PNG and JPEG - nothing else (no WebP, no SVG, no
// GIF). Rather than pull in an image-conversion library (another native or
// WASM dependency to worry about on a constrained cPanel Node host), a file
// in an unsupported format is simply treated the same as a missing/corrupt
// one: the caller falls back to a plain link, exactly like the on-screen
// preview already does for broken images.
import fs from "fs/promises";
import path from "path";

export type PdfImageSource = { data: Buffer; format: "png" | "jpg" };

function detectImageFormat(buf: Buffer): "png" | "jpg" | null {
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "jpg";
  }
  return null;
}

// Cache remote fetches for the lifetime of one PDF generation - the same
// external favicon URL can otherwise be requested many times across pages.
const remoteImageCache = new Map<string, Promise<Buffer | null>>();

async function fetchRemoteImage(url: string): Promise<Buffer | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

async function readLocalImage(url: string): Promise<Buffer | null> {
  try {
    const filePath = path.join(process.cwd(), "public", url.replace(/^\/+/, ""));
    return await fs.readFile(filePath);
  } catch {
    return null;
  }
}

// A caller may pass this app's own "/api/images?url=..." route instead of a
// plain image reference - that route exists so the on-screen preview's
// <img> tags can reliably reach an uploaded file even on hosts where
// requests to /upload/... don't always make it to the Node app (a common
// gap on shared/cPanel hosting, where only /api/* is guaranteed to be
// proxied through to it). PDF generation, though, already runs inside that
// same Node process - so unwrap the proxy to its real target (a local path
// or a remote URL) and resolve it directly below, rather than making an
// HTTP request back to this same server. That self-request would add a
// pointless network hop at best, and at worst can hang outright on a
// single-worker Node host, where the request generating this PDF and the
// request meant to answer it would be competing for the same worker.
function unwrapImagesApiUrl(url: string): string {
  const marker = "/api/images?";
  const markerIndex = url.indexOf(marker);
  if (markerIndex === -1) return url;

  const query = url.slice(markerIndex + marker.length);
  const target = new URLSearchParams(query).get("url");
  return target || url;
}

// react-pdf can't decode WebP (or anything else beyond PNG/JPEG), but a
// WordPress "featured image" is very often served as WebP these days. Rather
// than drop the image entirely, re-encode it to JPEG with sharp - its
// prebuilt binaries cover standard linux-x64 hosting (including a typical
// cPanel Node.js app) with no compiler step, so it's safe to lean on here
// even though the rest of this module otherwise avoids native dependencies.
async function convertToJpeg(buffer: Buffer): Promise<Buffer | null> {
  try {
    const sharp = (await import("sharp")).default;
    return await sharp(buffer).jpeg({ quality: 88 }).toBuffer();
  } catch {
    return null;
  }
}

export async function loadPdfImage(
  url?: string | null
): Promise<PdfImageSource | null> {
  if (!url) return null;

  url = unwrapImagesApiUrl(url);

  let buffer: Buffer | null;

  if (/^https?:\/\//i.test(url)) {
    if (!remoteImageCache.has(url)) {
      remoteImageCache.set(url, fetchRemoteImage(url));
    }
    buffer = await remoteImageCache.get(url)!;
  } else {
    buffer = await readLocalImage(url);
  }

  if (!buffer) return null;

  let format = detectImageFormat(buffer);

  if (!format) {
    const converted = await convertToJpeg(buffer);
    if (!converted) return null;
    buffer = converted;
    format = "jpg";
  }

  return { data: buffer, format };
}
