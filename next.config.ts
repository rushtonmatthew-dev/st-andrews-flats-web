import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // sharp's native libvips is loaded at runtime and isn't traced automatically on Vercel.
  outputFileTracingIncludes: {
    "/api/marketing/card-jpg": ["./node_modules/sharp/**/*", "./node_modules/@img/**/*"],
  },
};

export default nextConfig;
