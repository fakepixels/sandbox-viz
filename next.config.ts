import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['@daytonaio/sdk', '@daytonaio/api-client'],
};

export default nextConfig;
