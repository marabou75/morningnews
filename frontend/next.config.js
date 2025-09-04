/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'picsum.photos',
      's.yimg.com',
      'platform.theverge.com',
      'images.wsj.net',
      'media.zenfs.com',
      'cdn.vox-cdn.com',
    ],
    unoptimized: true,
  },
};
module.exports = nextConfig;
