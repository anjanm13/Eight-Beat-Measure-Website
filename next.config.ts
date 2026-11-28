import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingExcludes: {
    "*": ["./data/**", "./backups/**"],
  },
  serverExternalPackages: ["sharp"],
  images: {
    localPatterns: [
      { pathname: "/api/uploads/**" },
      { pathname: "/photos/**" },
      { pathname: "/albums/**" },
      { pathname: "/members/**" },
      { pathname: "/*.png" },
      { pathname: "/*.jpg" },
      { pathname: "/*.svg" },
    ],
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "is1-ssl.mzstatic.com" },
      { protocol: "https", hostname: "i.scdn.co" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
};

export default nextConfig;
