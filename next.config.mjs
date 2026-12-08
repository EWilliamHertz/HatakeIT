/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['three'],
  images: {
    unoptimized: false,
  },
  async headers() {
    return [
      {
        // Next marks prerendered HTML as `s-maxage=31536000`, which lets the
        // Hosting/CDN edge keep an old build for up to a year after a deploy.
        // Keep long-lived caching for hashed assets only; revalidate HTML.
        source: '/:path((?!_next/static|_next/image|images).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=0, s-maxage=0, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
