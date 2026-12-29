/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentFeedback: true,
    // Room for burger photos uploaded in the admin.
    serverActions: { bodySizeLimit: "9mb" },
  },
  // Browsers keep pictures for 31 days. A changed picture needs a new file name.
  images: { formats: ["image/webp"], minimumCacheTTL: 2678400 },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
