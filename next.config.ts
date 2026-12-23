import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // PDFKit loads its built-in fonts via package export aliases at runtime.
  // Next's static tracer does not reliably discover those dynamic requires,
  // so explicitly ship them with both standalone PDF route handlers.
  outputFileTracingIncludes: {
    "/api/press-report/pdf": ["./node_modules/pdfkit/js/standard-fonts/**/*"],
    "/api/admin/press-report/pdf": ["./node_modules/pdfkit/js/standard-fonts/**/*"],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  trailingSlash: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  experimental: {
    optimizeCss: true,
    serverActions: {
      allowedOrigins: ['zeestmedia.com', 'dev.zeestmedia.com', 'kzg28zhk-3000.inc1.devtunnels.ms'],
    },
  },
  allowedDevOrigins: ['192.168.1.9', 'zeestmedia.com', 'www.zeestmedia.com', 'kzg28zhk-3000.inc1.devtunnels.ms'],
};

export default nextConfig;
