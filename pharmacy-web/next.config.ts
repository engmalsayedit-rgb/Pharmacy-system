import type { NextConfig } from "next";
// @ts-expect-error - next-pwa doesn't have types out of the box
import withPWAInit from "next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
});

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  turbopack: {},
};

export default withPWA(nextConfig);
