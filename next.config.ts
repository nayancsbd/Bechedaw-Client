import type { NextConfig } from "next";

const apiUrl = (process.env.API_URL || "http://localhost:5001").replace(
  /\/+$/,
  "",
);

const nextConfig: NextConfig = {
  reactCompiler: true,
  devIndicators: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "i.ibb.co.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiUrl}/api/:path*`,
      },
    ];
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
