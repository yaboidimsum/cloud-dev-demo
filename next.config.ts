import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "uccareer.id" },
      { protocol: "https", hostname: "images.genius.com" },
      { protocol: "https", hostname: "i.scdn.co" },
      { protocol: "https", hostname: "scontent-cgk2-2.cdninstagram.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com" },
      { protocol: "https", hostname: "static.wikia.nocookie.net" },
      { protocol: "https", hostname: "i.pinimg.com" },
    ],
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  outputFileTracingIncludes: {
    "/projects": ["./content/projects"],
    "/projects/[id]": ["./content/projects"],
    "/blogs": ["./content/blogs"],
    "/blogs/[id]": ["./content/blogs"],
    "/certificate": ["./content/certificate"],
    "/apple-dev/[id]": ["./content/projects"],
  },
};

export default nextConfig;
