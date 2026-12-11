import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,

  // Strip console.log/info/debug from production bundles (auth responses incl. tokens
  // were being logged to the browser console). console.error/warn are kept.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },

  images: {
    // Next 16 only allows quality 75 by default; hero sliders request 100.
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "awsbuckettestforclient.s3.ap-south-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "automotivesuperstore.com.au",
      },
      {
        protocol: "https",
        hostname: "images.samsung.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "kayhanaudio.com.au",
      },
      {
        protocol: "https",
        hostname: "d198m4c88a0fux.cloudfront.net",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
    ],
  },
};

export default nextConfig;
