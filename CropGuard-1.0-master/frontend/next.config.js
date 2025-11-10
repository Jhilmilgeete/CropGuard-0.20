/** @type {import('next').NextConfig} */
const nextConfig = {
  // Basic configuration for Next.js 14
  reactStrictMode: true,
  poweredByHeader: false,

  // TypeScript configuration
  typescript: {
    ignoreBuildErrors: false,
  },

  // ESLint configuration
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Image optimization
  images: {
    unoptimized: true,
    domains: ["localhost"],
  },

  // Custom headers for API routes
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Access-Control-Allow-Origin",
            value: "*",
          },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET, POST, PUT, DELETE, OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization",
          },
        ],
      },
    ];
  },

  // Environment variables
  env: {
    CUSTOM_KEY: "cropguard-ai",
  },

  // Webpack configuration for better Windows compatibility
  webpack: (config, { dev }) => {
    // Fix for Windows path issues
    config.resolve.symlinks = false;

    // Better file watching for Windows
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
        ignored: /node_modules/,
      };
    }

    return config;
  },
};

module.exports = nextConfig;
