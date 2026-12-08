import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // pdf-parse/pdfjs quebram se o bundler reescrever o worker.
  serverExternalPackages: ["pdf-parse", "pdfjs-dist", "unpdf", "mammoth", "word-extractor"],
  // Upload de imagem (5 MB) e PDFs de IA (10 MB) via Server Action.
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
