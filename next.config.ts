import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ['pdf-parse', '@react-pdf/renderer', 'bcryptjs'],
};

export default nextConfig;
