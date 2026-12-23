// Downscales/re-encodes an image file in the browser *before* it's uploaded
// as a report screenshot/logo/hero image. Raw screenshots straight out of a
// screenshot tool are often several megabytes at full (sometimes retina)
// resolution - far larger than anything a 1120px-wide PDF page needs. Left
// uncompressed, every one of those pixels has to be re-rasterized by
// html2canvas at PDF-export time, which is what makes "Download PDF Report"
// feel like it hangs the page on reports with a handful of screenshots.
//
// This runs entirely client-side against the local File the admin picked
// (never a remote URL), so there's no CORS/tainted-canvas concern here.
export async function compressImageFile(
  file: File,
  {
    maxDimension = 1600,
    quality = 0.85,
  }: { maxDimension?: number; quality?: number } = {}
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const longestSide = Math.max(bitmap.width, bitmap.height);
    const scale = Math.min(1, maxDimension / longestSide);

    // Already small enough on disk and in pixel dimensions - leave it alone.
    if (scale >= 1 && file.size < 900 * 1024) {
      bitmap.close?.();
      return file;
    }

    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      bitmap.close?.();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    bitmap.close?.();

    // Keep PNGs as PNGs (a logo may rely on transparency); only re-encode
    // JPEG/WebP sources at a slightly lossy quality, since those never had
    // transparency to begin with. PNGs still shrink a lot just from the
    // dimension reduction above.
    const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";

    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(
        resolve,
        outputType,
        outputType === "image/jpeg" ? quality : undefined
      )
    );

    if (!blob || blob.size >= file.size) return file;

    const ext = outputType === "image/png" ? "png" : "jpg";
    const newName = file.name.replace(/\.[a-zA-Z0-9]+$/, "") + "." + ext;

    return new File([blob], newName, { type: outputType });
  } catch {
    // If anything about compression fails (unsupported format, etc.), just
    // upload the original file rather than blocking the admin.
    return file;
  }
}
