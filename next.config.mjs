/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/apex-logistics-demo",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
