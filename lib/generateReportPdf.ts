// DEPRECATED - no longer used.
//
// PDF generation for press-release reports moved server-side: see
// app/api/admin/press-report/pdf/route.ts (a headless Chromium instance,
// reused via lib/pdfBrowser.ts, prints app/report-print/[slug] straight to
// PDF). That's both faster and more correct than rasterizing the report in
// the admin's own browser tab with html2canvas, which is what this file
// used to do - on reports with several full-resolution screenshots, that
// approach could block the tab's main thread for a very long time.
//
// This file is kept only because it can't be deleted from this session
// (no remote shell access to this machine) - it is safe to delete manually.
export {};
