// DEPRECATED - no longer used.
//
// This used to manage a reused headless Chromium (Puppeteer) instance for
// server-side PDF export. That approach was dropped because Puppeteer needs
// a full Chromium binary plus a number of system shared libraries that
// aren't available (and can't be installed without root) on typical shared
// cPanel Node.js hosting. PDF generation now uses @react-pdf/renderer
// instead - see lib/reportPdfDocument.tsx - which is pure JS/WASM and needs
// no browser at all.
//
// Kept only because it can't be deleted from this session (no remote shell
// access to this machine) - safe to delete manually, along with
// app/report-print/[slug]/page.tsx and lib/reportPrintTokens.ts.
export {};
