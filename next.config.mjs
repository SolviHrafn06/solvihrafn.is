/** @type {import('next').NextConfig} */
import { readFileSync } from 'node:fs';
const gameApi = JSON.parse(readFileSync(new URL('./app/leikjasvor/connection.json', import.meta.url), 'utf8')).api;
const nextConfig = {
  ...(process.env.NETLIFY !== 'true' ? { output: 'export' } : {}),
  trailingSlash: true,
  images: { unoptimized: true },
  ...(process.env.NODE_ENV === 'development' ? {
    async rewrites() {
      return [{ source: '/api/games/', destination: process.env.GAME_API_UPSTREAM || gameApi }];
    },
  } : {}),
};
export default nextConfig;
