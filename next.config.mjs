/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NETLIFY !== 'true' ? { output: 'export' } : {}),
  trailingSlash: true,
  experimental: { globalNotFound: true },
  images: { unoptimized: true },
};
export default nextConfig;
