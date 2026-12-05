import type { NextConfig } from "next";

const isGhPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = isGhPages
  ? {
      output: "export",
      basePath: "/moody-growth-studio",
      images: { unoptimized: true },
    }
  : {
      async rewrites() {
        const backendUrl =
          process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";
        return [
          {
            source: "/api/:path*",
            destination: `${backendUrl}/api/:path*`,
          },
          {
            source: "/renders/:path*",
            destination: `${backendUrl}/renders/:path*`,
          },
        ];
      },
    };

export default nextConfig;
